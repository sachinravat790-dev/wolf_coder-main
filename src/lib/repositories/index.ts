import { DonationRepository } from './donation.repository';
import { BeneficiaryRepository } from './beneficiary.repository';
import { ExpenseRepository } from './expense.repository';
import { AllocationRepository } from './allocation.repository';
import { EvidenceRepository } from './evidence.repository';

export * from './donation.repository';
export * from './beneficiary.repository';
export * from './expense.repository';
export * from './allocation.repository';
export * from './evidence.repository';

export class DatabaseRepository {
  // Donation methods
  static createDonation = DonationRepository.createDonation;
  static getDonationReceipt = DonationRepository.getDonationReceipt;

  // Beneficiary methods
  static createBeneficiary = BeneficiaryRepository.createBeneficiary;
  static getBeneficiaries = BeneficiaryRepository.getBeneficiaries;
  static getBeneficiaryById = BeneficiaryRepository.getBeneficiaryById;
  static updateBeneficiary = BeneficiaryRepository.updateBeneficiary;
  static uploadBeneficiaryDocument = BeneficiaryRepository.uploadBeneficiaryDocument;
  static getBeneficiaryDocuments = BeneficiaryRepository.getBeneficiaryDocuments;
  static deleteBeneficiaryDocument = BeneficiaryRepository.deleteBeneficiaryDocument;
  static createAidDisbursement = BeneficiaryRepository.createAidDisbursement;
  static getBeneficiaryDisbursements = BeneficiaryRepository.getBeneficiaryDisbursements;

  // Expense methods
  static getExpenses = ExpenseRepository.getExpenses;
  static createExpense = ExpenseRepository.createExpense;

  // Allocation methods
  static createAllocation = AllocationRepository.createAllocation;

  // Evidence methods
  static createEvidence = EvidenceRepository.createEvidence;
}
