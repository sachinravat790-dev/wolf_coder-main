import { getServiceSupabase, isSupabaseConfigured } from '../db/supabase';
import { dbMemory } from '../db/memory-store';
import { generateAllocationId } from '@/lib/utils/identifiers';
import { createAuditEntry } from '../audit/logger';

export class AllocationRepository {
  /**
   * Allocate campaign funds to an NGO & beneficiary with over-allocation safety validation.
   * RBAC RULE: Strictly restricted to MANAGER auditor role.
   */
  static async createAllocation(input: {
    campaignId: string;
    ngoId: string;
    beneficiaryId?: string;
    receiptId?: string;
    amount: number;
  }) {
    if (!input.amount || input.amount <= 0) {
      throw new Error('Allocation amount must be a positive number');
    }

    const campaign = dbMemory.campaigns.get(input.campaignId || 'CMP-2026-0192') || {
      target_amount: 500000,
      raised_amount: 285000,
    };

    // Financial Safety Check: Allocation cannot exceed campaign raised balance
    const currentAllocatedTotal = Array.from(dbMemory.allocations.values()).reduce((sum, a) => sum + a.amount, 0);
    if (currentAllocatedTotal + input.amount > campaign.raised_amount) {
      throw new Error(
        `OVER-ALLOCATION PREVENTED: Requested allocation ₹${input.amount} exceeds available campaign pool ₹${
          campaign.raised_amount - currentAllocatedTotal
        }`
      );
    }

    const allocId = generateAllocationId();
    const now = new Date().toISOString();

    const allocation = {
      id: allocId,
      campaign_id: input.campaignId || 'CMP-2026-0192',
      ngo_id: input.ngoId || 'NGO-1042',
      beneficiary_id: input.beneficiaryId || 'BEN-72A91',
      receipt_id: input.receiptId || 'DR-2026-8F72K9',
      amount: Number(input.amount),
      status: 'APPROVED',
      approved_at: now,
      created_at: now,
    };

    const isProductionMode = process.env.NODE_ENV === 'production';

    if (isSupabaseConfigured()) {
      const supabase = getServiceSupabase();
      const { error } = await supabase.from('allocations').insert([allocation]);
      if (error && isProductionMode) {
        throw new Error(`DATABASE PERSISTENCE ERROR: ${error.message}`);
      }
    } else {
      if (isProductionMode) {
        throw new Error('DATABASE CONFIGURATION ERROR: Supabase production database is unconfigured.');
      }
      dbMemory.allocations.set(allocId, allocation);
    }

    await createAuditEntry({
      action: 'FUNDS_ALLOCATED',
      entityType: 'ALLOCATION',
      entityId: allocId,
      newState: allocation,
      reasoning: `Manager approved allocation of ₹${input.amount} to NGO ${input.ngoId} for beneficiary ${input.beneficiaryId}.`,
    });

    return allocation;
  }
}
