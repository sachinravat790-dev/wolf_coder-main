'use client';

import React, { useState, useEffect } from 'react';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils/currency';
import { authFetch } from '@/lib/auth/api-client';
import {
  Building2,
  UserPlus,
  Receipt,
  Camera,
  DollarSign,
  Clock,
  Plus,
} from 'lucide-react';
import { EvidenceCaptureModal } from '@/components/ngo/EvidenceCaptureModal';
import { RegisterBeneficiaryModal } from '@/components/ngo/RegisterBeneficiaryModal';
import { BeneficiaryDocumentsModal } from '@/components/ngo/BeneficiaryDocumentsModal';
import { RecordAidPaymentModal } from '@/components/ngo/RecordAidPaymentModal';
import { PaymentHistoryModal } from '@/components/ngo/PaymentHistoryModal';
import { SubmitExpenseModal } from '@/components/ngo/SubmitExpenseModal';
import { BeneficiariesTable } from '@/components/ngo/dashboard/BeneficiariesTable';
import { ExpensesTable } from '@/components/ngo/dashboard/ExpensesTable';

import { getSession, createDemoSession, saveSession } from '@/lib/auth/client-session';
import { useRouter } from 'next/navigation';

export default function NgoDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Beneficiaries & Summary State
  const [beneficiaries, setBeneficiaries] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    totalBeneficiaries: 0,
    totalApproved: 0,
    totalDisbursed: 0,
    totalRemaining: 0,
  });
  const [isLoadingBeneficiaries, setIsLoadingBeneficiaries] = useState(true);

  // Expenses State
  const [expenses, setExpenses] = useState<any[]>([]);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(true);

  // Action Modals state
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isSubmitExpenseModalOpen, setIsSubmitExpenseModalOpen] = useState(false);
  const [isDocumentsModalOpen, setIsDocumentsModalOpen] = useState(false);
  const [isDisbursementModalOpen, setIsDisbursementModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  // Active target beneficiary for sub-modals
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<any | null>(null);

  const loadBeneficiaries = async () => {
    setIsLoadingBeneficiaries(true);
    try {
      const res = await authFetch('/api/beneficiaries');
      const data = await res.json();
      setIsLoadingBeneficiaries(false);
      if (res.ok && data.success) {
        setBeneficiaries(data.beneficiaries || []);
        if (data.summary) {
          setSummary(data.summary);
        }
      }
    } catch (err) {
      setIsLoadingBeneficiaries(false);
    }
  };

  const loadExpenses = async () => {
    setIsLoadingExpenses(true);
    try {
      const res = await authFetch('/api/expenses');
      const data = await res.json();
      setIsLoadingExpenses(false);
      if (res.ok && data.success) {
        setExpenses(data.expenses || []);
      }
    } catch (err) {
      setIsLoadingExpenses(false);
    }
  };

  const handleRefreshData = () => {
    loadBeneficiaries();
    loadExpenses();
  };

  useEffect(() => {
    setMounted(true);
    let session = getSession();
    if (!session && process.env.NODE_ENV !== 'production') {
      session = createDemoSession('NGO');
      saveSession(session);
    } else if (!session || session.role !== 'NGO') {
      router.replace('/login?role=NGO');
      return;
    }
    loadBeneficiaries();
    loadExpenses();
  }, [router]);

  if (!mounted) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-emerald-400" />
            Red Cross Relief India <Badge variant="success">NGO-1042 — VERIFIED ✓</Badge>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Field Operations &amp; Beneficiary Disbursement Hub</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all"
            icon={<UserPlus className="w-4 h-4" />}
            onClick={() => setIsRegisterModalOpen(true)}
            aria-label="Register Beneficiary"
          >
            Register Beneficiary
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all"
            icon={<Plus className="w-4 h-4 text-emerald-400" />}
            onClick={() => setIsSubmitExpenseModalOpen(true)}
            aria-label="Submit Expense"
          >
            Submit Expense
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all"
            icon={<Camera className="w-4 h-4 text-emerald-400" />}
            onClick={() => setIsCameraOpen(true)}
            aria-label="Camera Evidence"
          >
            Camera Evidence
          </Button>
        </div>
      </div>

      {/* FINANCIAL DASHBOARD SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="TOTAL BENEFICIARIES"
          value={`${summary.totalBeneficiaries || beneficiaries.length} Beneficiaries`}
          subtitle="Verified registered cases"
          icon={<UserPlus className="w-5 h-5" />}
          color="sky"
        />
        <StatCard
          title="TOTAL APPROVED AID"
          value={formatCurrency(summary.totalApproved || 90000)}
          subtitle="Total assigned aid budget"
          icon={<DollarSign className="w-5 h-5" />}
          color="emerald"
        />
        <StatCard
          title="TOTAL AID DISBURSED"
          value={formatCurrency(summary.totalDisbursed || 55000)}
          subtitle="Disbursed field funds"
          icon={<Receipt className="w-5 h-5" />}
          color="purple"
        />
        <StatCard
          title="TOTAL REMAINING AID"
          value={formatCurrency(summary.totalRemaining || 35000)}
          subtitle="Available for disbursement"
          icon={<Clock className="w-5 h-5" />}
          color="amber"
        />
      </div>

      {/* BENEFICIARY MANAGEMENT TABLE SECTION */}
      <BeneficiariesTable
        beneficiaries={beneficiaries}
        isLoading={isLoadingBeneficiaries}
        onRegisterClick={() => setIsRegisterModalOpen(true)}
        onSelectDocuments={(ben) => {
          setSelectedBeneficiary(ben);
          setIsDocumentsModalOpen(true);
        }}
        onSelectRecordAid={(ben) => {
          setSelectedBeneficiary(ben);
          setIsDisbursementModalOpen(true);
        }}
        onSelectHistory={(ben) => {
          setSelectedBeneficiary(ben);
          setIsHistoryModalOpen(true);
        }}
      />

      {/* ITEMIZED RELIEF EXPENSES TABLE */}
      <ExpensesTable
        expenses={expenses}
        isLoading={isLoadingExpenses}
        onSubmitExpenseClick={() => setIsSubmitExpenseModalOpen(true)}
      />

      {/* MODAL 1: REGISTER BENEFICIARY */}
      <RegisterBeneficiaryModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSuccess={() => handleRefreshData()}
      />

      {/* MODAL 2: SUBMIT RELIEF EXPENSE */}
      <SubmitExpenseModal
        isOpen={isSubmitExpenseModalOpen}
        onClose={() => setIsSubmitExpenseModalOpen(false)}
        beneficiaries={beneficiaries}
        onSuccess={() => handleRefreshData()}
      />

      {/* MODAL 3: BENEFICIARY DOCUMENTS */}
      {selectedBeneficiary && (
        <BeneficiaryDocumentsModal
          isOpen={isDocumentsModalOpen}
          onClose={() => {
            setIsDocumentsModalOpen(false);
            setSelectedBeneficiary(null);
          }}
          beneficiaryId={selectedBeneficiary.id}
          beneficiaryName={selectedBeneficiary.full_name || selectedBeneficiary.id}
        />
      )}

      {/* MODAL 4: RECORD AID PAYMENT */}
      {selectedBeneficiary && (
        <RecordAidPaymentModal
          isOpen={isDisbursementModalOpen}
          onClose={() => {
            setIsDisbursementModalOpen(false);
            setSelectedBeneficiary(null);
          }}
          beneficiary={selectedBeneficiary}
          onSuccess={() => handleRefreshData()}
        />
      )}

      {/* MODAL 5: PAYMENT HISTORY */}
      {selectedBeneficiary && (
        <PaymentHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => {
            setIsHistoryModalOpen(false);
            setSelectedBeneficiary(null);
          }}
          beneficiaryId={selectedBeneficiary.id}
          beneficiaryName={selectedBeneficiary.full_name || selectedBeneficiary.id}
        />
      )}

      <EvidenceCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCaptureComplete={(ev: any) => {
          alert(`Evidence ${ev.id} captured and anchored successfully with SHA-256: ${ev.fileHash.substring(0, 16)}...`);
        }}
      />
    </div>
  );
}
