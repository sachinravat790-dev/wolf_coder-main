'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils/currency';
import { UserPlus, FileText, CreditCard, History } from 'lucide-react';

interface BeneficiariesTableProps {
  beneficiaries: any[];
  isLoading: boolean;
  onRegisterClick: () => void;
  onSelectDocuments: (ben: any) => void;
  onSelectRecordAid: (ben: any) => void;
  onSelectHistory: (ben: any) => void;
}

export const BeneficiariesTable: React.FC<BeneficiariesTableProps> = ({
  beneficiaries,
  isLoading,
  onRegisterClick,
  onSelectDocuments,
  onSelectRecordAid,
  onSelectHistory,
}) => {
  return (
    <Card
      title="Beneficiary Aid Management"
      subtitle="Manage beneficiaries, upload supporting verification documents, record aid disbursements, and inspect payment history"
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all"
          icon={<UserPlus className="w-3.5 h-3.5" />}
          onClick={onRegisterClick}
          aria-label="Register New Beneficiary Button"
        >
          + Register New Beneficiary
        </Button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="text-[11px] uppercase tracking-wider bg-slate-950/60 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3">Beneficiary</th>
              <th className="p-3">Emergency Need</th>
              <th className="p-3">Approved</th>
              <th className="p-3">Spent</th>
              <th className="p-3">Remaining</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 font-medium">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  Loading beneficiary records...
                </td>
              </tr>
            ) : beneficiaries.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No beneficiaries registered yet. Click &quot;Register New Beneficiary&quot; to add one.
                </td>
              </tr>
            ) : (
              beneficiaries.map((ben) => {
                const approved = Number(ben.approved_amount || ben.estimated_cost || 0);
                const spent = Number(ben.spent_amount || 0);
                const remaining = Number(ben.remaining_amount ?? approved - spent);

                let statusVariant: 'success' | 'warning' | 'info' | 'neutral' = 'info';
                if (ben.status === 'FULLY_DISBURSED') statusVariant = 'success';
                else if (ben.status === 'PARTIALLY_DISBURSED') statusVariant = 'warning';
                else if (ben.status === 'APPROVED') statusVariant = 'info';

                return (
                  <tr key={ben.id} className="hover:bg-slate-900/50">
                    <td className="p-3">
                      <div className="font-bold text-slate-100">
                        {ben.full_name || 'Anonymous Beneficiary'}
                      </div>
                      <div className="font-mono text-[11px] text-emerald-400">{ben.id}</div>
                    </td>
                    <td className="p-3 max-w-[200px] truncate text-slate-300">
                      {ben.emergency_need || ben.aid_required || ben.anonymized_summary}
                    </td>
                    <td className="p-3 font-extrabold text-emerald-400">
                      {formatCurrency(approved)}
                    </td>
                    <td className="p-3 font-extrabold text-amber-400">
                      {formatCurrency(spent)}
                    </td>
                    <td className="p-3 font-extrabold text-blue-400">
                      {formatCurrency(remaining)}
                    </td>
                    <td className="p-3">
                      <Badge variant={statusVariant}>{ben.status || 'REGISTERED'}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectDocuments(ben)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-bold text-slate-300 cursor-pointer transition-colors"
                          title="Manage Documents"
                        >
                          <FileText className="w-3 h-3 text-emerald-400" />
                          Docs
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectRecordAid(ben)}
                          disabled={remaining <= 0}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                            remaining <= 0
                              ? 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed'
                              : 'bg-emerald-950/60 hover:bg-emerald-900/80 border-emerald-500/40 text-emerald-300'
                          }`}
                          title="Record Aid Payment"
                        >
                          <CreditCard className="w-3 h-3" />
                          + Record Aid
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectHistory(ben)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-bold text-slate-300 cursor-pointer transition-colors"
                          title="Payment History"
                        >
                          <History className="w-3 h-3 text-blue-400" />
                          History
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
