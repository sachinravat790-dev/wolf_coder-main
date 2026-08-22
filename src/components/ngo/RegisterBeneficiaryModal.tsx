'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { authFetch } from '@/lib/auth/api-client';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PersonalAddressForm } from './beneficiary/PersonalAddressForm';
import { AidInfoForm } from './beneficiary/AidInfoForm';
import { DocumentUploadForm, SelectedDoc } from './beneficiary/DocumentUploadForm';

interface RegisterBeneficiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newBeneficiary: any) => void;
}

export const RegisterBeneficiaryModal: React.FC<RegisterBeneficiaryModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  // Section A & B — Personal & Address Details
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [familyMembers, setFamilyMembers] = useState('4');

  const [address, setAddress] = useState('');
  const [cityDistrict, setCityDistrict] = useState('');
  const [stateName, setStateName] = useState('Himachal Pradesh');
  const [pinCode, setPinCode] = useState('');

  // Section C — Emergency / Aid Information
  const [emergencyNeed, setEmergencyNeed] = useState('');
  const [aidCategory, setAidCategory] = useState('Medical Treatment');
  const [priority, setPriority] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [requestedAmount, setRequestedAmount] = useState('50000');
  const [approvedAmount, setApprovedAmount] = useState('50000');
  const [description, setDescription] = useState('');

  // Section D — Verification Documents Upload
  const [docCategory, setDocCategory] = useState('Hospital Estimate');
  const [selectedDocs, setSelectedDocs] = useState<SelectedDoc[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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

      setSelectedDocs((prev) => [...prev, { file, category: docCategory }]);
      e.target.value = '';
    }
  };

  const handleRemoveDoc = (index: number) => {
    setSelectedDocs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Full Name is required.');
      return;
    }
    if (!mobile.trim()) {
      setErrorMsg('Mobile Number is required.');
      return;
    }
    if (!age || Number(age) <= 0) {
      setErrorMsg('Valid age is required.');
      return;
    }
    if (!address.trim() || !cityDistrict.trim()) {
      setErrorMsg('Full address and City/District are required.');
      return;
    }
    if (!emergencyNeed.trim()) {
      setErrorMsg('Emergency / Relief Need is required.');
      return;
    }
    const reqAmt = Number(requestedAmount);
    const appAmt = Number(approvedAmount);
    if (!reqAmt || reqAmt <= 0) {
      setErrorMsg('Valid requested aid amount is required.');
      return;
    }
    if (!appAmt || appAmt <= 0) {
      setErrorMsg('Valid approved aid amount is required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await authFetch('/api/beneficiaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          mobile,
          email,
          age: Number(age),
          gender,
          familyMembers: Number(familyMembers) || 1,
          address,
          cityDistrict: `${cityDistrict}${stateName ? `, ${stateName}` : ''}${pinCode ? ` - ${pinCode}` : ''}`,
          emergencyNeed,
          aidCategory,
          priority,
          requestedAmount: reqAmt,
          approvedAmount: appAmt,
          description,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.beneficiary) {
        throw new Error(data.error || 'Failed to register beneficiary.');
      }

      const createdBen = data.beneficiary;

      if (selectedDocs.length > 0) {
        for (const docItem of selectedDocs) {
          try {
            await authFetch(`/api/beneficiaries/${createdBen.id}/documents`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                documentType: docItem.category,
                filename: docItem.file.name,
                mimeType: docItem.file.type || 'application/pdf',
                fileSize: docItem.file.size,
                storagePath: `documents/${createdBen.id.toLowerCase()}_${docItem.file.name}`,
              }),
            });
          } catch (docErr) {
            console.warn('Initial document upload warning:', docErr);
          }
        }
      }

      setIsSubmitting(false);
      setSuccessMsg(`Beneficiary registered successfully — ${createdBen.id}`);

      setTimeout(() => {
        onSuccess(createdBen);
        onClose();
        setSuccessMsg(null);
        setFullName('');
        setMobile('');
        setEmergencyNeed('');
        setRequestedAmount('50000');
        setApprovedAmount('50000');
        setDescription('');
        setSelectedDocs([]);
      }, 1500);
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Failed to register beneficiary.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Beneficiary"
      subtitle="Create a verified beneficiary case and assign an approved aid budget."
    >
      {successMsg ? (
        <div className="py-8 text-center space-y-4 animate-fade-in">
          <div className="p-4 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-block">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h3 className="text-xl font-bold text-slate-100">{successMsg}</h3>
          <p className="text-xs text-slate-400">Updating NGO Workspace dashboard and beneficiary tables...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}

          <PersonalAddressForm
            fullName={fullName}
            setFullName={setFullName}
            mobile={mobile}
            setMobile={setMobile}
            email={email}
            setEmail={setEmail}
            age={age}
            setAge={setAge}
            gender={gender}
            setGender={setGender}
            familyMembers={familyMembers}
            setFamilyMembers={setFamilyMembers}
            address={address}
            setAddress={setAddress}
            cityDistrict={cityDistrict}
            setCityDistrict={setCityDistrict}
            stateName={stateName}
            setStateName={setStateName}
            pinCode={pinCode}
            setPinCode={setPinCode}
          />

          <AidInfoForm
            emergencyNeed={emergencyNeed}
            setEmergencyNeed={setEmergencyNeed}
            aidCategory={aidCategory}
            setAidCategory={setAidCategory}
            priority={priority}
            setPriority={setPriority}
            requestedAmount={requestedAmount}
            setRequestedAmount={setRequestedAmount}
            approvedAmount={approvedAmount}
            setApprovedAmount={setApprovedAmount}
            description={description}
            setDescription={setDescription}
          />

          <DocumentUploadForm
            docCategory={docCategory}
            setDocCategory={setDocCategory}
            selectedDocs={selectedDocs}
            onFileSelect={handleFileSelect}
            onRemoveDoc={handleRemoveDoc}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="outline" type="button" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>

            <Button variant="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Registering...' : 'Register Beneficiary & Budget'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
