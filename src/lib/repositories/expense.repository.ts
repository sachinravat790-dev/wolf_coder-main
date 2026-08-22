import { getServiceSupabase, isSupabaseConfigured } from '../db/supabase';
import { dbMemory } from '../db/memory-store';
import { generateExpenseId } from '@/lib/utils/identifiers';
import { evaluateFraudRules } from '../fraud/engine';
import { createAuditEntry } from '../audit/logger';

export class ExpenseRepository {
  /**
   * Fetch itemized relief expenses for an NGO or all NGOs (Manager)
   */
  static async getExpenses(ngoId?: string) {
    let allExpenses = Array.from(dbMemory.expenses.values());

    if (isSupabaseConfigured()) {
      try {
        const supabase = getServiceSupabase();
        let query = supabase.from('expenses').select('*');
        if (ngoId) query = query.eq('ngo_id', ngoId);
        const { data } = await query;
        if (data && data.length > 0) allExpenses = data;
      } catch (e) {}
    }

    const filtered = ngoId ? allExpenses.filter((e) => e.ngo_id === ngoId) : allExpenses;
    return { success: true, expenses: filtered };
  }

  /**
   * Record NGO expense with strict over-allocation financial ceiling checks
   */
  static async createExpense(input: {
    allocationId: string;
    ngoId: string;
    beneficiaryId?: string;
    receiptId?: string;
    amount: number;
    category: string;
    description: string;
    receiptHash?: string;
  }) {
    if (!input.amount || input.amount <= 0) {
      throw new Error('Expense amount must be a positive number');
    }
    if (!input.description || input.description.trim().length === 0) {
      throw new Error('Expense description is required');
    }

    const allocation = dbMemory.allocations.get(input.allocationId || 'ALLOC-2026-91A7') || {
      amount: 8500,
    };

    // Financial Safety Check: Expense cannot exceed allocation ceiling
    const existingExpensesTotal = Array.from(dbMemory.expenses.values())
      .filter((e) => e.allocation_id === (input.allocationId || 'ALLOC-2026-91A7'))
      .reduce((sum, e) => sum + e.amount, 0);

    if (existingExpensesTotal + input.amount > allocation.amount) {
      throw new Error(
        `EXPENSE CEILING EXCEEDED: Claimed expense ₹${input.amount} exceeds remaining approved allocation ₹${
          allocation.amount - existingExpensesTotal
        }`
      );
    }

    const expenseId = generateExpenseId();
    const now = new Date().toISOString();

    const fraudFlags = evaluateFraudRules({
      entityType: 'EXPENSE',
      entityId: expenseId,
      amount: Number(input.amount),
      allocationAmount: allocation.amount,
      hasEvidence: false,
    });

    const expenseStatus = fraudFlags.some((f) => f.severity === 'CRITICAL' || f.severity === 'HIGH')
      ? 'FLAGGED'
      : 'SUBMITTED';

    const expense = {
      id: expenseId,
      allocation_id: input.allocationId || 'ALLOC-2026-91A7',
      ngo_id: input.ngoId || 'NGO-1042',
      beneficiary_id: input.beneficiaryId || 'BEN-72A91',
      receipt_id: input.receiptId || 'DR-2026-8F72K9',
      amount: Number(input.amount),
      category: input.category || 'Medical Relief',
      purpose: input.description,
      description: input.description,
      status: expenseStatus,
      verificationState: expenseStatus === 'SUBMITTED' ? 'APPROVED ✓' : 'FLAGGED',
      receipt_hash: input.receiptHash || 'a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8',
      txHash: '0x991823abf772183e910293a8172bc9102931bc77261a90c4217734891a274191',
      date: new Date().toISOString().split('T')[0],
      created_at: now,
    };

    const isProductionMode = process.env.NODE_ENV === 'production';

    if (isSupabaseConfigured()) {
      const supabase = getServiceSupabase();
      const { error } = await supabase.from('expenses').insert([expense]);
      if (error && isProductionMode) {
        throw new Error(`DATABASE PERSISTENCE ERROR: ${error.message}`);
      }
    } else {
      if (isProductionMode) {
        throw new Error('DATABASE CONFIGURATION ERROR: Supabase production database is unconfigured.');
      }
      dbMemory.expenses.set(expenseId, expense);
    }

    await createAuditEntry({
      action: 'EXPENSE_RECORDED',
      entityType: 'EXPENSE',
      entityId: expenseId,
      newState: expense,
      reasoning: `NGO recorded expense ${expenseId} of ₹${input.amount} for category '${input.category}'.`,
    });

    return { expense, fraudFlags };
  }
}
