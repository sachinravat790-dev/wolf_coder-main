'use client';

import React from 'react';

interface AidInfoFormProps {
  emergencyNeed: string;
  setEmergencyNeed: (val: string) => void;
  aidCategory: string;
  setAidCategory: (val: string) => void;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  setPriority: (val: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW') => void;
  requestedAmount: string;
  setRequestedAmount: (val: string) => void;
  approvedAmount: string;
  setApprovedAmount: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
}

export const AidInfoForm: React.FC<AidInfoFormProps> = ({
  emergencyNeed,
  setEmergencyNeed,
  aidCategory,
  setAidCategory,
  priority,
  setPriority,
  requestedAmount,
  setRequestedAmount,
  approvedAmount,
  setApprovedAmount,
  description,
  setDescription,
}) => {
  return (
    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
        Section C: Emergency Need & Aid Details
      </h4>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Emergency Need Summary <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Emergency Cardiac Surgery & Post-Op Intensive Care"
            value={emergencyNeed}
            onChange={(e) => setEmergencyNeed(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Aid Category</label>
            <select
              value={aidCategory}
              onChange={(e) => setAidCategory(e.target.value)}
              className="w-full px-2 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="Medical Treatment">Medical Treatment</option>
              <option value="Emergency Food Aid">Emergency Food Aid</option>
              <option value="Shelter Reconstruction">Shelter Reconstruction</option>
              <option value="Education Support">Education Support</option>
              <option value="Clean Water Supply">Clean Water Supply</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Urgency Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="w-full px-2 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="CRITICAL">🔴 CRITICAL (Immediate Action)</option>
              <option value="HIGH">🟠 HIGH (Within 48 Hours)</option>
              <option value="MEDIUM">🟡 MEDIUM (Standard Relief)</option>
              <option value="LOW">🟢 LOW (Routine Distribution)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Req. Amount (₹) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                min="100"
                required
                placeholder="50000"
                value={requestedAmount}
                onChange={(e) => {
                  setRequestedAmount(e.target.value);
                  if (!approvedAmount || Number(approvedAmount) === 0) {
                    setApprovedAmount(e.target.value);
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Appr. Ceiling (₹) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                min="100"
                required
                placeholder="50000"
                value={approvedAmount}
                onChange={(e) => setApprovedAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Detailed Case Description</label>
          <textarea
            rows={2}
            placeholder="Provide context regarding the emergency situation, hospital treatment plan, or relief requirement..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          ></textarea>
        </div>
      </div>
    </div>
  );
};
