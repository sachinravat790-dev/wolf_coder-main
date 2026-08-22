'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils/currency';
import { Plus } from 'lucide-react';

interface ExpensesTableProps {
  expenses: any[];
  isLoading: boolean;
  onSubmitExpenseClick: () => void;
}

export const ExpensesTable: React.FC<ExpensesTableProps> = ({
  expenses,
  isLoading,
  onSubmitExpenseClick,
}) => {
  return (
    <Card
      title="Itemized Relief Expenses"
      subtitle="Recorded field purchases anchored with receipt hashes and payment references"
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all"
          icon={<Plus className="w-3.5 h-3.5 text-emerald-400" />}
          onClick={onSubmitExpenseClick}
          aria-label="Submit Expense Card Button"
        >
          + Submit Expense
        </Button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="text-[11px] uppercase tracking-wider bg-slate-950/60 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Expense ID</th>
              <th className="p-3">Beneficiary</th>
              <th className="p-3">Category</th>
              <th className="p-3">Description</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Payment Method</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 font-medium">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  Loading relief expense records...
                </td>
              </tr>
            ) : expenses.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No relief expenses recorded yet. Click &quot;Submit Expense&quot; to log a field expense.
                </td>
              </tr>
            ) : (
              expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-900/50">
                  <td className="p-3 font-mono font-bold text-emerald-400">{exp.id}</td>
                  <td className="p-3 font-mono text-slate-300">{exp.beneficiary_id}</td>
                  <td className="p-3">{exp.category}</td>
                  <td className="p-3 text-slate-300 max-w-[220px] truncate">{exp.description || exp.purpose}</td>
                  <td className="p-3 font-extrabold text-slate-100">{formatCurrency(exp.amount)}</td>
                  <td className="p-3 text-slate-400">{exp.payment_method || 'UPI'}</td>
                  <td className="p-3">
                    <Badge variant="success">{exp.status || 'APPROVED'} ✓</Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
