'use client';

import React from 'react';
import { Upload, FileText, X } from 'lucide-react';

export interface SelectedDoc {
  file: File;
  category: string;
}

interface DocumentUploadFormProps {
  docCategory: string;
  setDocCategory: (val: string) => void;
  selectedDocs: SelectedDoc[];
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveDoc: (index: number) => void;
}

export const DocumentUploadForm: React.FC<DocumentUploadFormProps> = ({
  docCategory,
  setDocCategory,
  selectedDocs,
  onFileSelect,
  onRemoveDoc,
}) => {
  return (
    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
        Section D: Eligibility & Verification Documents
      </h4>

      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Document Category</label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="w-full px-2 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="Hospital Estimate">Hospital Cost Estimate / Medical Bill</option>
              <option value="Aadhaar / Gov ID">Government Photo ID (Aadhaar / Voter ID)</option>
              <option value="Ration Card">Income / Ration Card (BPL Certificate)</option>
              <option value="Disaster Relief Request">Disaster Relief Application</option>
              <option value="Other Evidence">Other Verification Document</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Select File (PDF, JPG, PNG &lt; 10MB)</label>
            <label className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-dashed border-emerald-500/50 hover:border-emerald-400 text-emerald-400 cursor-pointer flex items-center justify-center gap-2 transition-colors">
              <Upload className="w-4 h-4" />
              <span>Choose Document File</span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={onFileSelect}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {selectedDocs.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Selected Documents ({selectedDocs.length})
            </p>
            <div className="space-y-1.5">
              {selectedDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold text-slate-200 truncate">{doc.file.name}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px]">
                      {doc.category}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      ({(doc.file.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveDoc(idx)}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
