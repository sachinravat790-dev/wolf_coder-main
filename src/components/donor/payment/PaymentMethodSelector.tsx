'use client';

import React from 'react';
import { QRCodeGenerator } from '@/components/ui/QRCodeGenerator';
import {
  CreditCard,
  Building2,
  Wallet,
  Smartphone,
  Copy,
  Check,
  Globe,
  Lock,
} from 'lucide-react';

interface PaymentMethodSelectorProps {
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'crypto';
  setPaymentMethod: (method: 'upi' | 'card' | 'netbanking' | 'crypto') => void;
  upiVpa: string;
  upiUri: string;
  copiedUpi: boolean;
  onCopyUpi: () => void;
  cardHolder: string;
  setCardHolder: (val: string) => void;
  cardNumber: string;
  setCardNumber: (val: string) => void;
  cardExpiry: string;
  setCardExpiry: (val: string) => void;
  cardCvv: string;
  setCardCvv: (val: string) => void;
  selectedBank: string;
  setSelectedBank: (val: string) => void;
  connectedWallet: string;
  setConnectedWallet: (val: string) => void;
  selectedChain: 'sepolia' | 'amoy';
  setSelectedChain: (val: 'sepolia' | 'amoy') => void;
  amount: number;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  paymentMethod,
  setPaymentMethod,
  upiVpa,
  upiUri,
  copiedUpi,
  onCopyUpi,
  cardHolder,
  setCardHolder,
  cardNumber,
  setCardNumber,
  cardExpiry,
  setCardExpiry,
  cardCvv,
  setCardCvv,
  selectedBank,
  setSelectedBank,
  connectedWallet,
  setConnectedWallet,
  selectedChain,
  setSelectedChain,
  amount,
}) => {
  return (
    <div className="space-y-4">
      {/* Payment Method Switcher */}
      <div className="grid grid-cols-4 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
        <button
          type="button"
          onClick={() => setPaymentMethod('upi')}
          className={`py-2 px-1 rounded-lg text-xs font-bold flex flex-col items-center gap-1 transition-all ${
            paymentMethod === 'upi'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>UPI / QR</span>
        </button>

        <button
          type="button"
          onClick={() => setPaymentMethod('card')}
          className={`py-2 px-1 rounded-lg text-xs font-bold flex flex-col items-center gap-1 transition-all ${
            paymentMethod === 'card'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Card</span>
        </button>

        <button
          type="button"
          onClick={() => setPaymentMethod('netbanking')}
          className={`py-2 px-1 rounded-lg text-xs font-bold flex flex-col items-center gap-1 transition-all ${
            paymentMethod === 'netbanking'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Netbanking</span>
        </button>

        <button
          type="button"
          onClick={() => setPaymentMethod('crypto')}
          className={`py-2 px-1 rounded-lg text-xs font-bold flex flex-col items-center gap-1 transition-all ${
            paymentMethod === 'crypto'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>Web3 Crypto</span>
        </button>
      </div>

      {/* UPI Form */}
      {paymentMethod === 'upi' && (
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 text-center">
          <p className="text-xs text-slate-300 font-semibold">
            Scan QR with GPay, PhonePe, Paytm, or BHIM to pay ₹{amount.toLocaleString('en-IN')}
          </p>
          <div className="flex justify-center py-2">
            <QRCodeGenerator value={upiUri} size={160} />
          </div>
          <div className="flex items-center justify-center gap-2 text-xs">
            <span className="text-slate-400">VPA:</span>
            <code className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-emerald-400 font-mono font-bold">
              {upiVpa}
            </code>
            <button
              type="button"
              onClick={onCopyUpi}
              className="p-1 text-slate-400 hover:text-emerald-400 transition-colors"
            >
              {copiedUpi ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* Card Form */}
      {paymentMethod === 'card' && (
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Cardholder Name</label>
            <input
              type="text"
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Card Number</label>
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="4532 8891 2049 8891"
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Expiry (MM/YY)</label>
              <input
                type="text"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                placeholder="12/28"
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center justify-between">
                <span>CVV</span>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-400" /> Client Only
                </span>
              </label>
              <input
                type="password"
                maxLength={4}
                value={cardCvv}
                onChange={(e) => setCardCvv(e.target.value)}
                placeholder="•••"
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* Netbanking Form */}
      {paymentMethod === 'netbanking' && (
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <label className="block text-xs font-medium text-slate-300 mb-1">Select Bank</label>
          <select
            value={selectedBank}
            onChange={(e) => setSelectedBank(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="HDFC Bank">HDFC Bank</option>
            <option value="State Bank of India">State Bank of India (SBI)</option>
            <option value="ICICI Bank">ICICI Bank</option>
            <option value="Axis Bank">Axis Bank</option>
            <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
          </select>
        </div>
      )}

      {/* Crypto Form */}
      {paymentMethod === 'crypto' && (
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedChain('sepolia')}
              className={`p-2 rounded-lg border text-left flex items-center gap-2 ${
                selectedChain === 'sepolia'
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Globe className="w-4 h-4" />
              <div>
                <p className="text-xs font-bold">Ethereum Sepolia</p>
                <p className="text-[10px] text-slate-500">Chain: 11155111</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedChain('amoy')}
              className={`p-2 rounded-lg border text-left flex items-center gap-2 ${
                selectedChain === 'amoy'
                  ? 'bg-purple-950/40 border-purple-500/50 text-purple-400'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Globe className="w-4 h-4" />
              <div>
                <p className="text-xs font-bold">Polygon Amoy</p>
                <p className="text-[10px] text-slate-500">Chain: 80002</p>
              </div>
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Web3 Address</label>
            <input
              type="text"
              value={connectedWallet}
              onChange={(e) => setConnectedWallet(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};
