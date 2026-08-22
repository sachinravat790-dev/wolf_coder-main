'use client';

import React, { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { authFetch } from '@/lib/auth/api-client';
import { formatCurrency } from '@/lib/utils/currency';
import { AlertTriangle, CheckCircle2, ShieldCheck, Smartphone, Building2, Banknote, Wallet } from 'lucide-react';
import { ExpenseFormFields } from './expense/ExpenseFormFields';

interface SubmitExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  beneficiaries: any[];
  onSuccess: (updatedBeneficiary: any, expenseRecord: any) => void;
}

export const SubmitExpenseModal: React.FC<SubmitExpenseModalProps> = ({
  isOpen,
  onClose,
  beneficiaries,
  onSuccess,
}) => {
  const [selectedBenId, setSelectedBenId] = useState<string>(
    beneficiaries.length > 0 ? beneficiaries[0].id : ''
  );
  const [expenseCategory, setExpenseCategory] = useState('Medical Treatment');
  const [amount, setAmount] = useState('5000');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('Surgical supplies and physician fees');
  const [vendorName, setVendorName] = useState('XYZ Super Specialty Hospital');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Bank Transfer' | 'Cash' | 'Crypto'>('UPI');
  const [paymentReference, setPaymentReference] = useState('');

  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const currentBeneficiary = useMemo(() => {
    return beneficiaries.find((b) => b.id === selectedBenId) || beneficiaries[0] || null;
  }, [beneficiaries, selectedBenId]);

  const approvedAmount = Number(currentBeneficiary?.approved_amount || currentBeneficiary?.estimated_cost || 0);
  const spentAmount = Number(currentBeneficiary?.spent_amount || 0);
  const remainingBalance = approvedAmount - spentAmount;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg('FILE SIZE EXCEEDED: File size cannot exceed 10 MB.');
        return;
      }

      const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png'];
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      if (!allowedExts.includes(ext)) {
        setErrorMsg('INVALID FILE TYPE: Allowed formats are PDF, JPG, JPEG, and PNG.');
        return;
      }

      setReceiptFile(file);
    }
  };

  const isFormValid = () => {
    if (!currentBeneficiary) return false;
    const numericAmt = Number(amount);
    if (!numericAmt || isNaN(numericAmt) || numericAmt <= 0) return false;
    if (numericAmt > remainingBalance) return false;
    if (!description.trim()) return false;
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBeneficiary) {
      setErrorMsg('Please select a valid beneficiary.');
      return;
    }

    const numericAmt = Number(amount);
    if (!numericAmt || isNaN(numericAmt) || numericAmt <= 0) {
      setErrorMsg('Please enter a valid positive expense amount.');
      return;
    }

    if (numericAmt > remainingBalance) {
      setErrorMsg(`Cannot disburse more than remaining approved amount (${formatCurrency(remainingBalance)}).`);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await authFetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beneficiaryId: currentBeneficiary.id,
          ngoId: currentBeneficiary.ngo_id || 'NGO-1042',
          amount: numericAmt,
          category: expenseCategory,
          description,
          vendorName,
          paymentMethod,
          paymentReference: paymentReference || `REF-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || (!data.expense && !data.disbursement)) {
        throw new Error(data.error || 'Failed to record relief expense.');
      }

      const createdItem = data.disbursement || data.expense;

      if (receiptFile) {
        try {
          await authFetch(`/api/beneficiaries/${currentBeneficiary.id}/documents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              documentType: 'Field Expense Receipt',
              filename: receiptFile.name,
              mimeType: receiptFile.type || 'application/pdf',
              fileSize: receiptFile.size,
              storagePath: `evidence/${createdItem.id.toLowerCase()}_${receiptFile.name}`,
            }),
          });
        } catch (docErr) {
          console.warn('Expense receipt attachment warning:', docErr);
        }
      }

      setIsSubmitting(false);
      setSuccessMsg(`Expense recorded & disbursed successfully — ${createdItem.id}`);

      setTimeout(() => {
        onSuccess(data.beneficiary || currentBeneficiary, createdItem);
        onClose();
        setSuccessMsg(null);
        setAmount('5000');
        setReceiptFile(null);
      }, 1500);
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Failed to submit expense.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Field Relief Expense"
      subtitle="Log field purchases, record aid disbursements, and upload receipt evidence."
    >
      {successMsg ? (
        <div className="py-8 text-center space-y-4 animate-fade-in">
          <div className="p-4 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-block">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h3 className="text-xl font-bold text-slate-100">{successMsg}</h3>
          <p className="text-xs text-slate-400">Updating NGO budget ledgers and beneficiary aid records...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}

          <ExpenseFormFields
            beneficiaries={beneficiaries}
            selectedBenId={selectedBenId}
            setSelectedBenId={setSelectedBenId}
            currentBeneficiary={currentBeneficiary}
            remainingBalance={remainingBalance}
            approvedAmount={approvedAmount}
            spentAmount={spentAmount}
            expenseCategory={expenseCategory}
            setExpenseCategory={setExpenseCategory}
            amount={amount}
            setAmount={setAmount}
            expenseDate={expenseDate}
            setExpenseDate={setExpenseDate}
            description={description}
            setDescription={setDescription}
            vendorName={vendorName}
            setVendorName={setVendorName}
            receiptFile={receiptFile}
            onFileChange={handleFileChange}
            onRemoveFile={() => setReceiptFile(null)}
          />

          {/* Payment Method Options */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Disbursement Mode</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'UPI', label: 'UPI / QR', icon: <Smartphone className="w-4 h-4" /> },
                { id: 'Bank Transfer', label: 'Bank Transfer', icon: <Building2 className="w-4 h-4" /> },
                { id: 'Cash', label: 'Cash', icon: <Banknote className="w-4 h-4" /> },
                { id: 'Crypto', label: 'Crypto', icon: <Wallet className="w-4 h-4" /> },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`py-2 px-1 rounded-lg text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                    paymentMethod === m.id
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <p>Financial Ceiling Protection: Server automatically prevents disbursements exceeding beneficiary remaining balance.</p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button variant="outline" type="button" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitting || !isFormValid()}>
              {isSubmitting ? 'Recording Expense...' : 'Record Expense & Disburse'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
