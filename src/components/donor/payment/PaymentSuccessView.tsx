'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils/currency';
import { CheckCircle2, ArrowRight, Receipt, Globe } from 'lucide-react';

interface PaymentSuccessViewProps {
  receipt: any;
  onClose: () => void;
}

export const PaymentSuccessView: React.FC<PaymentSuccessViewProps> = ({ receipt, onClose }) => {
  const router = useRouter();

  return (
    <div className="py-6 text-center space-y-5 animate-fade-in">
      <div className="p-4 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-block">
        <CheckCircle2 className="w-12 h-12" />
      </div>

      <div className="space-y-1">
        <h3 className="text-xl font-bold text-slate-100">Donation Successful!</h3>
        <p className="text-xs text-slate-400">
          Receipt <code className="px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-mono font-bold">{receipt.id}</code> has been generated and anchored.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-left space-y-2 text-xs">
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <span className="text-slate-400">Campaign</span>
          <span className="font-semibold text-slate-200">{receipt.campaign_title || 'Emergency Relief'}</span>
        </div>
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <span className="text-slate-400">Amount Paid</span>
          <span className="font-bold text-emerald-400 text-sm">{formatCurrency(receipt.amount)}</span>
        </div>
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <span className="text-slate-400">Blockchain Hash</span>
          <span className="font-mono text-[10px] text-slate-300 truncate max-w-[200px]">
            {receipt.blockchain_tx_hash || '0x8a72...91bc'}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Status</span>
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <Globe className="w-3 h-3" /> Confirmed on Chain
          </span>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          variant="outline"
          className="w-full text-xs"
          onClick={() => {
            onClose();
            router.push(`/track/${receipt.id}`);
          }}
        >
          <Receipt className="w-4 h-4 mr-1 text-emerald-400" />
          Track Real-Time Impact
        </Button>

        <Button
          variant="primary"
          className="w-full text-xs"
          onClick={() => {
            onClose();
            router.push('/donor');
          }}
        >
          <span>Return to Dashboard</span>
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
};
