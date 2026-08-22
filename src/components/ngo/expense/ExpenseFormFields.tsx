'use client';

import React from 'react';
import { formatCurrency } from '@/lib/utils/currency';
import { Upload, FileText, X } from 'lucide-react';

interface ExpenseFormFieldsProps {
  beneficiaries: any[];
  selectedBenId: string;
  setSelectedBenId: (val: string) => void;
  currentBeneficiary: any;
  remainingBalance: number;
  approvedAmount: number;
  spentAmount: number;
  expenseCategory: string;
  setExpenseCategory: (val: string) => void;
  amount: string;
  setAmount: (val: string) => void;
  expenseDate: string;
  setExpenseDate: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  vendorName: string;
  setVendorName: (val: string) => void;
  receiptFile: File | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
}

export const ExpenseFormFields: React.FC<ExpenseFormFieldsProps> = ({
  beneficiaries,
  selectedBenId,
  setSelectedBenId,
  currentBeneficiary,
  remainingBalance,
  approvedAmount,
  spentAmount,
  expenseCategory,
  setExpenseCategory,
  amount,
  setAmount,
  expenseDate,
  setExpenseDate,
  description,
  setDescription,
  vendorName,
  setVendorName,
  receiptFile,
  onFileChange,
  onRemoveFile,
}) => {
  return (
    <div className="space-y-4">
      {/* Beneficiary Selector */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-1">
          Select Beneficiary <span className="text-rose-400">*</span>
        </label>
        <select
          value={selectedBenId}
          onChange={(e) => setSelectedBenId(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-emerald-500"
        >
          {beneficiaries.map((b) => (
            <option key={b.id} value={b.id}>
              {b.full_name || 'Anonymous'} ({b.id}) — Remaining: {formatCurrency(b.remaining_amount ?? (b.approved_amount || b.estimated_cost || 0) - (b.spent_amount || 0))}
            </option>
          ))}
        </select>
      </div>

      {/* Financial Status Summary */}
      {currentBeneficiary && (
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">Approved Budget</p>
            <p className="font-bold text-emerald-400">{formatCurrency(approvedAmount)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">Already Spent</p>
            <p className="font-bold text-amber-400">{formatCurrency(spentAmount)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">Remaining Ceiling</p>
            <p className={`font-bold ${remainingBalance > 0 ? 'text-blue-400' : 'text-rose-400'}`}>
              {formatCurrency(remainingBalance)}
            </p>
          </div>
        </div>
      )}

      {/* Category & Amount */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Expense Category</label>
          <select
            value={expenseCategory}
            onChange={(e) => setExpenseCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="Medical Treatment">Medical Treatment / Surgery</option>
            <option value="Medicines & ICU Care">Medicines &amp; ICU Care</option>
            <option value="Emergency Food Kits">Emergency Food Kits</option>
            <option value="Shelter Repair Materials">Shelter Repair Materials</option>
            <option value="Logistics & Transport">Logistics &amp; Transport</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Expense Amount (₹) <span className="text-rose-400">*</span>
          </label>
          <input
            type="number"
            min="1"
            max={remainingBalance}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-bold"
          />
        </div>
      </div>

      {/* Vendor & Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Vendor / Payee Name</label>
          <input
            type="text"
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
            placeholder="e.g. XYZ Super Specialty Hospital"
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Expense Date</label>
          <input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-1">
          Purpose / Description <span className="text-rose-400">*</span>
        </label>
        <textarea
          rows={2}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detailed justification of relief expense..."
          className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        ></textarea>
      </div>

      {/* File Upload Attachment */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-1">
          Attach Field Receipt / Invoice (PDF, JPG, PNG &lt; 10MB)
        </label>
        {receiptFile ? (
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
            <div className="flex items-center gap-2 overflow-hidden">
              <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold text-slate-200 truncate">{receiptFile.name}</span>
              <span className="text-[10px] text-slate-400">
                ({(receiptFile.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
            </div>
            <button
              type="button"
              onClick={onRemoveFile}
              className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-dashed border-emerald-500/50 hover:border-emerald-400 text-emerald-400 cursor-pointer flex items-center justify-center gap-2 transition-colors">
            <Upload className="w-4 h-4" />
            <span>Upload Receipt / Bill Image</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={onFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>
    </div>
  );
};
