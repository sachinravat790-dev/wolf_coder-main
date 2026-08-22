import { getServiceSupabase, isSupabaseConfigured } from '../db/supabase';
import { dbMemory } from '../db/memory-store';
import { generateBeneficiaryId, generateDocumentId, generateAidDisbursementId } from '@/lib/utils/identifiers';
import { evaluateFraudRules } from '../fraud/engine';
import { createAuditEntry } from '../audit/logger';

export class BeneficiaryRepository {
  /**
   * Register a new beneficiary with server-side validation and ID generation
   */
  static async createBeneficiary(input: {
    fullName?: string;
    mobile?: string;
    email?: string;
    age?: number;
    gender?: string;
    address?: string;
    cityDistrict?: string;
    emergencyNeed?: string;
    familyMembers?: number;
    priority?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    requestedAmount?: number;
    approvedAmount?: number;
    aidCategory?: string;
    description?: string;
    category?: string;
    aidRequired?: string;
    hospitalName?: string;
    treatmentType?: string;
    estimatedCost?: number;
    anonymizedSummary?: string;
    documentHash?: string;
    ngoId?: string;
  }) {
    const aidReq = input.emergencyNeed || input.aidRequired;
    if (!aidReq || aidReq.trim().length === 0) {
      throw new Error('Required aid description is mandatory');
    }
    const cost = Number(input.requestedAmount || input.estimatedCost || 0);
    if (!cost || cost <= 0) {
      throw new Error('Valid positive estimated cost is required');
    }

    const benId = generateBeneficiaryId();
    const now = new Date().toISOString();

    const fraudFlags = evaluateFraudRules({
      entityType: 'BENEFICIARY',
      entityId: benId,
      documentHash: input.documentHash,
      existingHashes: ['e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
    });

    const approvedAmt = input.approvedAmount !== undefined ? Number(input.approvedAmount) : 0;
    const initialStatus = fraudFlags.length > 0 ? 'UNDER_REVIEW' : approvedAmt > 0 ? 'APPROVED' : 'PENDING';

    const beneficiary = {
      id: benId,
      ngo_id: input.ngoId || 'NGO-1042',
      full_name: input.fullName || 'Anonymous Beneficiary',
      mobile: input.mobile || '',
      email: input.email || '',
      age: Number(input.age || 0),
      gender: input.gender || 'Unspecified',
      address: input.address || '',
      city_district: input.cityDistrict || '',
      emergency_need: aidReq,
      family_members: Number(input.familyMembers || 1),
      priority: input.priority || 'MEDIUM',
      requested_amount: cost,
      approved_amount: approvedAmt,
      spent_amount: 0,
      remaining_amount: approvedAmt,
      aid_category: input.aidCategory || input.category || 'Medical',
      description: input.description || input.anonymizedSummary || aidReq,
      category: (input.aidCategory || input.category || 'MEDICAL').toUpperCase(),
      aid_required: aidReq,
      status: initialStatus,
      hospital_name: input.hospitalName || 'General Hospital',
      treatment_type: input.treatmentType || 'Emergency Aid',
      estimated_cost: cost,
      anonymized_summary: input.anonymizedSummary || aidReq,
      created_at: now,
      updated_at: now,
    };

    const isProductionMode = process.env.NODE_ENV === 'production';

    if (isSupabaseConfigured()) {
      const supabase = getServiceSupabase();
      const { error } = await supabase.from('beneficiaries').insert([beneficiary]);
      if (error && isProductionMode) {
        throw new Error(`DATABASE PERSISTENCE ERROR: ${error.message}`);
      }
    } else {
      if (isProductionMode) {
        throw new Error('DATABASE CONFIGURATION ERROR: Supabase production database is unconfigured.');
      }
      dbMemory.beneficiaries.set(benId, beneficiary);
    }

    await createAuditEntry({
      action: 'BENEFICIARY_REGISTERED',
      entityType: 'BENEFICIARY',
      entityId: benId,
      newState: beneficiary,
      reasoning: `NGO registered new beneficiary ${benId} (${beneficiary.full_name}) with requested amount ₹${cost}.`,
    });

    return { beneficiary, fraudFlags };
  }

  /**
   * Fetch all beneficiaries for an NGO or all NGOs (Manager) with spending totals summary
   */
  static async getBeneficiaries(ngoId?: string) {
    let allBeneficiaries = Array.from(dbMemory.beneficiaries.values());

    if (isSupabaseConfigured()) {
      try {
        const supabase = getServiceSupabase();
        let query = supabase.from('beneficiaries').select('*');
        if (ngoId) query = query.eq('ngo_id', ngoId);
        const { data } = await query;
        if (data && data.length > 0) allBeneficiaries = data;
      } catch (e) {}
    }

    const filtered = ngoId ? allBeneficiaries.filter((b) => b.ngo_id === ngoId) : allBeneficiaries;

    const summary = {
      totalBeneficiaries: filtered.length,
      totalApproved: filtered.reduce((sum, b) => sum + (b.approved_amount || b.estimated_cost || 0), 0),
      totalDisbursed: filtered.reduce((sum, b) => sum + (b.spent_amount || 0), 0),
      totalRemaining: filtered.reduce((sum, b) => sum + (b.remaining_amount || 0), 0),
    };

    return { success: true, beneficiaries: filtered, summary };
  }

  /**
   * Fetch single beneficiary details along with documents and disbursement records
   */
  static async getBeneficiaryById(id: string) {
    let beneficiary = dbMemory.beneficiaries.get(id);

    if (!beneficiary && isSupabaseConfigured()) {
      try {
        const supabase = getServiceSupabase();
        const { data } = await supabase.from('beneficiaries').select('*').eq('id', id).single();
        if (data) beneficiary = data;
      } catch (e) {}
    }

    if (!beneficiary) {
      throw new Error(`Beneficiary with ID '${id}' not found.`);
    }

    const documents = Array.from(dbMemory.beneficiaryDocuments.values()).filter(
      (d) => d.beneficiary_id === id
    );
    const disbursements = Array.from(dbMemory.aidDisbursements.values()).filter(
      (d) => d.beneficiary_id === id
    );

    return { beneficiary, documents, disbursements };
  }

  /**
   * Update beneficiary record in database
   */
  static async updateBeneficiary(id: string, updates: any) {
    let beneficiary = dbMemory.beneficiaries.get(id);
    if (!beneficiary) {
      throw new Error(`Beneficiary '${id}' not found`);
    }

    const updated = {
      ...beneficiary,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    dbMemory.beneficiaries.set(id, updated);
    return updated;
  }

  /**
   * Upload supporting document for a beneficiary with 10MB size and file type validation
   */
  static async uploadBeneficiaryDocument(input: {
    beneficiaryId: string;
    ngoId: string;
    documentType: string;
    filename: string;
    mimeType: string;
    fileSize: number;
    storagePath?: string;
    uploadedBy?: string;
  }) {
    const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png'];
    const ext = input.filename.substring(input.filename.lastIndexOf('.')).toLowerCase();

    if (!allowedMimeTypes.includes((input.mimeType || '').toLowerCase()) && !allowedExts.includes(ext)) {
      throw new Error('INVALID FILE TYPE: Allowed file types are PDF, JPG, JPEG, and PNG.');
    }

    if (input.fileSize > 10 * 1024 * 1024) {
      throw new Error('FILE SIZE EXCEEDED: File size cannot exceed 10 MB.');
    }

    const docId = generateDocumentId();
    const now = new Date().toISOString();

    const document = {
      id: docId,
      beneficiary_id: input.beneficiaryId,
      ngo_id: input.ngoId,
      document_type: input.documentType || 'Eligibility Document',
      filename: input.filename,
      mime_type: input.mimeType,
      file_size: input.fileSize,
      storage_path: input.storagePath || `documents/${docId.toLowerCase()}_${input.filename}`,
      uploaded_by: input.uploadedBy || 'NGO Field Representative',
      created_at: now,
    };

    dbMemory.beneficiaryDocuments.set(docId, document);

    await createAuditEntry({
      action: 'DOCUMENT_UPLOADED',
      entityType: 'BENEFICIARY_DOCUMENT',
      entityId: docId,
      newState: document,
      reasoning: `Document '${input.filename}' uploaded for beneficiary ${input.beneficiaryId}.`,
    });

    return document;
  }

  /**
   * Get all uploaded documents for a beneficiary
   */
  static async getBeneficiaryDocuments(beneficiaryId: string) {
    return Array.from(dbMemory.beneficiaryDocuments.values()).filter(
      (d) => d.beneficiary_id === beneficiaryId
    );
  }

  /**
   * Delete uploaded document
   */
  static async deleteBeneficiaryDocument(documentId: string) {
    const doc = dbMemory.beneficiaryDocuments.get(documentId);
    if (!doc) {
      throw new Error(`Document with ID '${documentId}' not found.`);
    }
    dbMemory.beneficiaryDocuments.delete(documentId);
    return { success: true };
  }

  /**
   * Record aid disbursement with strict server-side financial ceiling validation
   */
  static async createAidDisbursement(input: {
    beneficiaryId: string;
    ngoId: string;
    amount: number;
    aidType: string;
    paymentMethod: string;
    paymentReference?: string;
    notes?: string;
    receiptDocumentUrl?: string;
    campaignId?: string;
  }) {
    if (!input.amount || typeof input.amount !== 'number' || input.amount <= 0) {
      throw new Error('Valid positive disbursement amount is required');
    }

    const beneficiary = dbMemory.beneficiaries.get(input.beneficiaryId);
    if (!beneficiary) {
      throw new Error(`Beneficiary with ID '${input.beneficiaryId}' not found.`);
    }

    if (input.ngoId && beneficiary.ngo_id !== input.ngoId) {
      throw new Error(`UNAUTHORIZED: Organization policy prevents NGO from disbursing funds for another NGO's beneficiary.`);
    }

    const approvedAmount = Number(beneficiary.approved_amount || beneficiary.estimated_cost || 0);
    const currentSpent = Number(beneficiary.spent_amount || 0);
    const remainingBalance = approvedAmount - currentSpent;

    // SERVER-SIDE FINANCIAL VALIDATION: Reject over-spending
    if (input.amount > remainingBalance) {
      throw new Error('Cannot disburse more than remaining approved amount.');
    }

    const aidId = generateAidDisbursementId();
    const now = new Date().toISOString();
    const newSpent = currentSpent + Number(input.amount);
    const newRemaining = approvedAmount - newSpent;

    // Automatic Beneficiary Status Calculation
    let newStatus = 'PARTIALLY_DISBURSED';
    if (newSpent >= approvedAmount) {
      newStatus = 'FULLY_DISBURSED';
    } else if (newSpent === 0) {
      newStatus = 'APPROVED';
    }

    // Persist updated financial fields on beneficiary in DB
    beneficiary.spent_amount = newSpent;
    beneficiary.remaining_amount = newRemaining;
    beneficiary.status = newStatus;
    beneficiary.updated_at = now;
    dbMemory.beneficiaries.set(input.beneficiaryId, beneficiary);

    const txHash = `SIMULATED-0x${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}`;

    const disbursement = {
      id: aidId,
      beneficiary_id: input.beneficiaryId,
      ngo_id: input.ngoId || beneficiary.ngo_id,
      campaign_id: input.campaignId || 'CMP-2026-0192',
      amount: Number(input.amount),
      aid_type: input.aidType || 'Emergency Relief',
      payment_method: input.paymentMethod || 'UPI',
      payment_status: 'COMPLETED',
      payment_reference: input.paymentReference || `REF-2026-${Math.floor(100000 + Math.random() * 900000)}`,
      blockchain_tx_hash: txHash,
      blockchain_tx_status: 'SIMULATED_TRANSACTION',
      payment_mode: 'DEVELOPMENT_SIMULATION',
      notes: input.notes || '',
      receipt_document_url: input.receiptDocumentUrl || '',
      created_at: now,
      updated_at: now,
    };

    dbMemory.aidDisbursements.set(aidId, disbursement);

    // Sync with expenses map so Itemized Relief Expenses table is always updated
    const expenseItem = {
      id: aidId,
      allocation_id: 'ALLOC-2026-91A7',
      ngo_id: input.ngoId || beneficiary.ngo_id,
      beneficiary_id: input.beneficiaryId,
      receipt_id: 'DR-2026-8F72K9',
      amount: Number(input.amount),
      category: input.aidType || 'Medical Treatment',
      purpose: input.notes || input.aidType || 'Emergency Relief',
      description: input.notes || `${input.aidType} via ${input.paymentMethod || 'UPI'}`,
      status: 'APPROVED',
      verificationState: 'APPROVED ✓',
      payment_method: input.paymentMethod || 'UPI',
      receipt_hash: 'a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8',
      txHash: txHash,
      date: new Date().toISOString().split('T')[0],
      created_at: now,
    };
    dbMemory.expenses.set(aidId, expenseItem);

    await createAuditEntry({
      action: 'AID_DISBURSED',
      entityType: 'AID_DISBURSEMENT',
      entityId: aidId,
      newState: disbursement,
      blockchainRef: txHash,
      reasoning: `NGO recorded aid disbursement of ₹${input.amount} for beneficiary ${input.beneficiaryId}. New remaining balance: ₹${newRemaining}.`,
    });

    return { disbursement, beneficiary, expense: expenseItem };
  }

  /**
   * Fetch disbursement history for a beneficiary
   */
  static async getBeneficiaryDisbursements(beneficiaryId: string) {
    return Array.from(dbMemory.aidDisbursements.values()).filter(
      (d) => d.beneficiary_id === beneficiaryId
    );
  }
}
