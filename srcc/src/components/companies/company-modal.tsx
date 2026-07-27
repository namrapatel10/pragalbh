'use client';

import React, { useState, useEffect } from 'react';
import { X, Building2, AlertCircle } from 'lucide-react';
import { Company, CompanyType } from '@/lib/types';

interface CompanyModalProps {
  isOpen: boolean;
  initialData?: Company | null;
  onClose: () => void;
  onSave: (data: any) => Promise<any>;
}

export const CompanyModal: React.FC<CompanyModalProps> = ({
  isOpen,
  initialData,
  onClose,
  onSave,
}) => {
  const [companyName, setCompanyName] = useState<string>('');
  const [companyType, setCompanyType] = useState<CompanyType>('Supplier');
  const [contactPerson, setContactPerson] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setCompanyName(initialData.company_name);
      setCompanyType(initialData.company_type);
      setContactPerson(initialData.contact_person || '');
      setPhone(initialData.phone || '');
    } else {
      setCompanyName('');
      setCompanyType('Supplier');
      setContactPerson('');
      setPhone('');
    }
    setErrorMsg('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!companyName.trim()) {
      setErrorMsg('Company name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (initialData) {
        await onSave({
          ...initialData,
          company_name: companyName.trim(),
          company_type: companyType,
          contact_person: contactPerson.trim(),
          phone: phone.trim(),
        });
      } else {
        await onSave({
          company_name: companyName.trim(),
          company_type: companyType,
          contact_person: contactPerson.trim(),
          phone: phone.trim(),
        });
      }

      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save company.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="erp-card w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-700 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono uppercase">
                {initialData ? 'EDIT COMPANY MASTER' : 'ADD COMPANY MASTER'}
              </h3>
              <p className="text-xs text-slate-400">
                {initialData ? 'Update registered company parameters' : 'Register Supplier, Annealing or Wire Draw entity'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs font-semibold text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Company Name *
            </label>
            <input
              type="text"
              placeholder="e.g., Tata Steel Ltd or Apex Annealers"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Company Category *
            </label>
            <select
              value={companyType}
              onChange={(e) => setCompanyType(e.target.value as CompanyType)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
            >
              <option value="Supplier">Supplier (Raw Wire Coil Manufacturer)</option>
              <option value="Annealing">Annealing Company (Heat Processor)</option>
              <option value="Wire Draw">Wire Draw Company (Drawing Unit)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Contact Person
            </label>
            <input
              type="text"
              placeholder="e.g., Rajesh Sharma"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Phone Number
            </label>
            <input
              type="text"
              placeholder="e.g., +91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50 transition-all font-mono"
            >
              {isSubmitting ? 'Saving...' : initialData ? 'Update Company' : 'Save Company'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
