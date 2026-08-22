'use client';

import React, { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { authFetch } from '@/lib/auth/api-client';
import { formatCurrency } from '@/lib/utils/currency';
import { AlertTriangle, ShieldCheck, Heart } from 'lucide-react';
import { PaymentMethodSelector } from './payment/PaymentMethodSelector';
import { PaymentSuccessView } from './payment/PaymentSuccessView';

interface DonationPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string;
  campaignTitle: string;
  amount: number;
  onSuccess?: (receipt: any) => void;
}

export const DonationPaymentModal: React.FC<DonationPaymentModalProps> = ({
  isOpen,
  onClose,
  campaignId,
  campaignTitle,
  amount,
  onSuccess,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'crypto'>('upi');

  // UPI State
  const [copiedUpi, setCopiedUpi] = useState(false);
  const upiVpa = 'relieftrack@demo';

  const upiUri = useMemo(() => {
    return `upi://pay?pa=${upiVpa}&pn=ReliefTrack%20Foundation&am=${amount}&tr=REF-${amount}-2026&cu=INR`;
  }, [amount]);

  // Card State
  const [cardHolder, setCardHolder] = useState('Rahul Sharma');
  const [cardNumber, setCardNumber] = useState('4532 8891 2049 8891');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('891');

  // Netbanking State
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Crypto State
  const [connectedWallet, setConnectedWallet] = useState('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
  const [selectedChain, setSelectedChain] = useState<'sepolia' | 'amoy'>('sepolia');

  // Processing & Result State
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successReceipt, setSuccessReceipt] = useState<any | null>(null);

  const handleCopyUpiId = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(upiVpa);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    }
  };

  const isFormValid = () => {
    if (amount <= 0) return false;
    if (paymentMethod === 'upi') return true;
    if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s/g, '');
      return (
        cardHolder.trim().length >= 2 &&
        cleanCard.length >= 12 &&
        cardExpiry.trim().length >= 4 &&
        cardCvv.trim().length >= 3
      );
    }
    if (paymentMethod === 'netbanking') return selectedBank.trim().length > 0;
    if (paymentMethod === 'crypto') return connectedWallet.trim().length >= 10;
    return false;
  };

  const handleProcessPayment = async () => {
    if (!isFormValid()) {
      setErrorMsg('Please complete all required payment inputs correctly.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const res = await authFetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaignId || 'CMP-2026-0192',
          amount: Number(amount),
          paymentMethod,
          paymentDetails: {
            upiVpa: paymentMethod === 'upi' ? upiVpa : undefined,
            upiUri: paymentMethod === 'upi' ? upiUri : undefined,
            cardHolder: paymentMethod === 'card' ? cardHolder : undefined,
            cardNumberMasked: paymentMethod === 'card' ? `•••• ${cardNumber.slice(-4)}` : undefined,
            bank: paymentMethod === 'netbanking' ? selectedBank : undefined,
            chain: paymentMethod === 'crypto' ? selectedChain : undefined,
            walletAddress: paymentMethod === 'crypto' ? connectedWallet : undefined,
          },
          walletAddress: paymentMethod === 'crypto' ? connectedWallet : undefined,
          chain: selectedChain,
        }),
      });

      const data = await res.json();
      setIsProcessing(false);

      if (!res.ok || !data.success || !data.receipt) {
        throw new Error(data.error || 'Payment processing failed. Please try again.');
      }

      setSuccessReceipt(data.receipt);
      if (onSuccess) {
        onSuccess(data.receipt);
      }
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMsg(err.message || 'An error occurred while executing the transaction.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={successReceipt ? 'Donation Confirmation' : 'Complete Donation Gateway'}
      subtitle={campaignTitle || 'Emergency Medical Relief Campaign 2026'}
    >
      {successReceipt ? (
        <PaymentSuccessView receipt={successReceipt} onClose={onClose} />
      ) : (
        <div className="space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}

          {/* Amount Header Banner */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Donation Amount</p>
              <p className="text-2xl font-bold text-emerald-400">{formatCurrency(amount)}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Fund Allocation</p>
              <p className="text-xs font-bold text-slate-200">85% Direct Aid • 15% Reserves</p>
            </div>
          </div>

          <PaymentMethodSelector
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            upiVpa={upiVpa}
            upiUri={upiUri}
            copiedUpi={copiedUpi}
            onCopyUpi={handleCopyUpiId}
            cardHolder={cardHolder}
            setCardHolder={setCardHolder}
            cardNumber={cardNumber}
            setCardNumber={setCardNumber}
            cardExpiry={cardExpiry}
            setCardExpiry={setCardExpiry}
            cardCvv={cardCvv}
            setCardCvv={setCardCvv}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
            connectedWallet={connectedWallet}
            setConnectedWallet={setConnectedWallet}
            selectedChain={selectedChain}
            setSelectedChain={setSelectedChain}
            amount={amount}
          />

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <p>
              100% Transparent: Every donation generates an immutable receipt anchored to Ethereum multi-chain ledger.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button variant="outline" onClick={onClose} disabled={isProcessing}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleProcessPayment}
              disabled={isProcessing || !isFormValid()}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              {isProcessing ? (
                'Securing Transaction...'
              ) : (
                <span className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-300 fill-rose-300" />
                  Donate {formatCurrency(amount)}
                </span>
              )}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
