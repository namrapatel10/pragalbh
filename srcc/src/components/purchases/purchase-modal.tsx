'use client';

import React, { useState } from 'react';
import { X, PlusCircle, AlertCircle, ShoppingCart } from 'lucide-react';
import { Company, Purchase } from '@/lib/types';

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  companies: Company[];
  onSave: (data: Omit<Purchase, 'purchase_id' | 'created_at' | 'status'>) => Promise<any>;
}

export const PurchaseModal: React.FC<PurchaseModalProps> = ({
  isOpen,
  onClose,
  companies,
  onSave,
}) => {
  const suppliers = companies.filter((c) => c.company_type === 'Supplier');

  const [supplierId, setSupplierId] = useState<string>(suppliers.length > 0 ? suppliers[0].company_id : '');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [grade, setGrade] = useState<string>('SAE 1008');
  const [inputDiameter, setInputDiameter] = useState<string>('5.50');
  const [purchasedWeight, setPurchasedWeight] = useState<string>('5000');
  const [cost, setCost] = useState<string>('325000');
  const [annealingRequired, setAnnealingRequired] = useState<boolean>(true);
  const [purchaseDate, setPurchaseDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!supplierId) {
      setErrorMsg('Please select a supplier.');
      return;
    }
    if (!invoiceNumber.trim()) {
      setErrorMsg('Invoice number is required.');
      return;
    }

    const weightNum = parseFloat(purchasedWeight);
    if (isNaN(weightNum) || weightNum <= 0) {
      setErrorMsg('Purchased weight must be greater than 0 kg.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        supplier_id: supplierId,
        invoice_number: invoiceNumber.trim(),
        grade: grade.trim(),
        input_diameter: parseFloat(inputDiameter) || 5.5,
        purchased_weight: weightNum,
        cost: parseFloat(cost) || 0,
        annealing_required: annealingRequired,
        purchase_date: purchaseDate,
      });

      // Reset form
      setInvoiceNumber('');
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create purchase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="erp-card w-full max-w-xl rounded-2xl p-6 shadow-2xl border border-slate-700 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono">CREATE NEW WIRE COIL PURCHASE</h3>
              <p className="text-xs text-slate-400">Record incoming raw material batch from supplier</p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Supplier & Purchase Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Supplier Company *
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                required
              >
                {suppliers.map((s) => (
                  <option key={s.company_id} value={s.company_id}>
                    {s.company_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Purchase Date *
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                required
              />
            </div>
          </div>

          {/* Invoice Number & Grade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Invoice Number *
              </label>
              <input
                type="text"
                placeholder="e.g. INV-2026-9901"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Steel Grade *
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="SAE 1008">SAE 1008 (Low Carbon)</option>
                <option value="SAE 1018">SAE 1018 (Medium Carbon)</option>
                <option value="HC 80B">HC 80B (High Carbon Spring)</option>
                <option value="CHQ 10B21">CHQ 10B21 (Cold Heading Boron)</option>
                <option value="EN 8D">EN 8D (Engineering Steel)</option>
              </select>
            </div>
          </div>

          {/* Input Diameter & Purchased Weight */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Input Dia (mm) *
              </label>
              <input
                type="number"
                step="0.05"
                placeholder="e.g. 5.50"
                value={inputDiameter}
                onChange={(e) => setInputDiameter(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Purchased Weight (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 5000"
                value={purchasedWeight}
                onChange={(e) => setPurchasedWeight(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Total Cost (INR ₹)
              </label>
              <input
                type="number"
                step="1"
                placeholder="e.g. 325000"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Annealing Required Checkbox */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-white font-mono">ANNEALING TREATMENT REQUIRED</div>
              <p className="text-[11px] text-slate-400">
                If checked, material will be routed via Annealing Company before Wire Drawing.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={annealingRequired}
                onChange={(e) => setAnnealingRequired(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Actions */}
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
              {isSubmitting ? 'Creating Purchase...' : 'Save Purchase Order'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
