'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowLeftRight,
  AlertCircle,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { Company, LocationType, MovementFormData, MovementStatus, Purchase } from '@/lib/types';
import { calculatePurchaseStock, formatWeight } from '@/lib/utils';

interface MovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchases: Purchase[];
  companies: Company[];
  movements: any[];
  onSave: (data: MovementFormData) => Promise<any>;
  defaultPurchaseId?: string;
}

export const MovementModal: React.FC<MovementModalProps> = ({
  isOpen,
  onClose,
  purchases,
  companies,
  movements,
  onSave,
  defaultPurchaseId,
}) => {
  const [selectedPurchaseId, setSelectedPurchaseId] = useState<string>('');
  const [fromLocation, setFromLocation] = useState<LocationType>('Supplier');
  const [toLocation, setToLocation] = useState<LocationType>('Wire Draw');
  const [companyId, setCompanyId] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [outputDiameter, setOutputDiameter] = useState<string>('');
  const [movementDate, setMovementDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [status, setStatus] = useState<MovementStatus>('Completed');
  const [remarks, setRemarks] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const selectedPurchase = purchases.find((p) => p.purchase_id === selectedPurchaseId);

  const stockBalances = selectedPurchase
    ? calculatePurchaseStock(selectedPurchase, movements)
    : null;

  const availableWeightAtOrigin = stockBalances
    ? fromLocation === 'Supplier'
      ? stockBalances.supplier
      : fromLocation === 'Annealing'
      ? stockBalances.annealing
      : fromLocation === 'Wire Draw'
      ? stockBalances.wire_draw
      : 0
    : 0;

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      const pid = defaultPurchaseId || (purchases.length > 0 ? purchases[0].purchase_id : '');
      setSelectedPurchaseId(pid);
      setWeight('');
      setOutputDiameter('');
      setStatus('Completed');
      setRemarks('');
      setErrorMsg('');
    }
  }, [isOpen, defaultPurchaseId, purchases]);

  // Auto-set toLocation when fromLocation or purchase changes
  useEffect(() => {
    if (!selectedPurchase) return;

    if (fromLocation === 'Supplier') {
      setToLocation(selectedPurchase.annealing_required ? 'Annealing' : 'Wire Draw');
    } else if (fromLocation === 'Annealing') {
      setToLocation('Wire Draw');
    } else if (fromLocation === 'Wire Draw') {
      setToLocation('Factory');
    }
  }, [fromLocation, selectedPurchaseId, selectedPurchase]);

  // Auto-populate target output diameter if purchase already defines one and moving to Wire Draw
  useEffect(() => {
    if (toLocation === 'Wire Draw' && selectedPurchase && selectedPurchase.output_diameter) {
      setOutputDiameter(selectedPurchase.output_diameter.toString());
    }
  }, [selectedPurchase, toLocation]);

  // Auto-select first eligible company when toLocation changes
  const eligibleCompanies = companies.filter((c) => {
    if (toLocation === 'Annealing') return c.company_type === 'Annealing';
    if (toLocation === 'Wire Draw') return c.company_type === 'Wire Draw';
    if (toLocation === 'Factory') return c.company_type === 'Wire Draw' || c.company_type === 'Supplier';
    return true;
  });

  useEffect(() => {
    if (eligibleCompanies.length > 0) {
      setCompanyId(eligibleCompanies[0].company_id);
    }
  }, [toLocation, selectedPurchaseId]);

  const sentNum = parseFloat(weight) || 0;
  const isWireDrawDestination = toLocation === 'Wire Draw';

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedPurchaseId) {
      setErrorMsg('Please select a Purchase ID.');
      return;
    }
    if (!companyId) {
      setErrorMsg('Please select a handling company.');
      return;
    }
    if (sentNum <= 0) {
      setErrorMsg('Weight Sent must be greater than 0 KG.');
      return;
    }
    if (sentNum > availableWeightAtOrigin) {
      setErrorMsg(
        `Cannot move ${formatWeight(sentNum)}. Only ${formatWeight(availableWeightAtOrigin)} is available at ${fromLocation}.`
      );
      return;
    }
    if (isWireDrawDestination && (!outputDiameter || parseFloat(outputDiameter) <= 0)) {
      setErrorMsg('Output Diameter (mm) is MANDATORY for Wire Draw movements.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        purchase_id: selectedPurchaseId,
        from_location: fromLocation,
        to_location: toLocation,
        company_id: companyId,
        weight: sentNum,
        output_diameter: isWireDrawDestination && outputDiameter ? parseFloat(outputDiameter) : undefined,
        movement_date: movementDate,
        status: status,
        remarks: remarks,
      });

      setWeight('');
      setOutputDiameter('');
      setRemarks('');
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to record movement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const stageColor = (loc: LocationType) => {
    if (loc === 'Supplier') return 'text-amber-400 bg-amber-500/10 border-amber-500/40';
    if (loc === 'Annealing') return 'text-orange-400 bg-orange-500/10 border-orange-500/40';
    if (loc === 'Wire Draw') return 'text-blue-400 bg-blue-500/10 border-blue-500/40';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/40';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="erp-card w-full max-w-xl rounded-2xl p-6 shadow-2xl border border-slate-700 space-y-5 animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono uppercase">
                RECORD MATERIAL MOVEMENT
              </h3>
              <p className="text-xs text-slate-400">Fast & simple movement entry across processing stages</p>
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

          {/* 1. Purchase ID Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              1. Purchase ID / Invoice *
            </label>
            <select
              value={selectedPurchaseId}
              onChange={(e) => setSelectedPurchaseId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              required
            >
              {purchases
                .filter((p) => p.status !== 'Completed')
                .map((p) => {
                  const stock = calculatePurchaseStock(p, movements);
                  return (
                    <option key={p.purchase_id} value={p.purchase_id}>
                      {p.invoice_number} | Grade: {p.grade} (Input Dia: {p.input_diameter}mm) | Avail: {stock.available_stock} kg
                    </option>
                  );
                })}
            </select>
          </div>

          {/* Stock Position Banner */}
          {selectedPurchase && stockBalances && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="font-semibold uppercase">Stock position: {selectedPurchase.invoice_number}</span>
                <span>Input Dia: <strong className="text-amber-300">{selectedPurchase.input_diameter}mm</strong></span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono">
                {(['Supplier', 'Annealing', 'Wire Draw', 'Factory'] as LocationType[]).map((loc) => {
                  const val =
                    loc === 'Supplier' ? stockBalances.supplier :
                    loc === 'Annealing' ? stockBalances.annealing :
                    loc === 'Wire Draw' ? stockBalances.wire_draw :
                    stockBalances.factory;
                  const active = fromLocation === loc;
                  return (
                    <div
                      key={loc}
                      className={`p-2 rounded-lg border text-[10px] ${
                        active
                          ? stageColor(loc)
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div>{loc}</div>
                      <div className="font-bold text-sm mt-0.5">{formatWeight(val)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. From → To Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                From Location *
              </label>
              <select
                value={fromLocation}
                onChange={(e) => setFromLocation(e.target.value as LocationType)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="Supplier">Supplier ({formatWeight(stockBalances?.supplier)})</option>
                {selectedPurchase?.annealing_required && (
                  <option value="Annealing">Annealing ({formatWeight(stockBalances?.annealing)})</option>
                )}
                <option value="Wire Draw">Wire Draw ({formatWeight(stockBalances?.wire_draw)})</option>
              </select>
            </div>

            <div className="flex justify-center pt-4">
              <ArrowRight className="h-5 w-5 text-slate-500" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                To Location *
              </label>
              <div className={`rounded-xl border px-3 py-2.5 text-xs font-bold font-mono ${stageColor(toLocation)}`}>
                {toLocation}
              </div>
            </div>
          </div>

          {/* 3. Handling Company */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Handling Company *
            </label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              required
            >
              {eligibleCompanies.map((c) => (
                <option key={c.company_id} value={c.company_id}>
                  {c.company_name} ({c.company_type})
                </option>
              ))}
            </select>
          </div>

          {/* 4. Movement Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Movement / Sent Date *
            </label>
            <input
              type="date"
              value={movementDate}
              onChange={(e) => setMovementDate(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              required
            />
          </div>

          {/* 5. Output Diameter — ONLY shown when toLocation === 'Wire Draw' */}
          {isWireDrawDestination && (
            <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-3.5 space-y-2">
              <label className="block text-xs font-bold text-cyan-300 font-mono uppercase flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-cyan-400" />
                  Output Diameter (mm) *
                </span>
                <span className="text-[10px] text-cyan-400 font-bold bg-cyan-500/20 px-2 py-0.5 rounded border border-cyan-500/40">
                  Mandatory for Wire Draw
                </span>
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 4.20 (target wire draw size)"
                value={outputDiameter}
                onChange={(e) => setOutputDiameter(e.target.value)}
                className="w-full rounded-xl border border-cyan-500/50 bg-slate-900 px-3.5 py-2.5 text-xs text-white font-mono font-bold focus:border-cyan-300 focus:outline-none"
                required
              />
              <span className="text-[10px] text-slate-400 block font-mono">
                Specify the mandatory output wire diameter produced at the Wire Draw stage.
              </span>
            </div>
          )}

          {/* 6. Weight Sent & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Weight Sent (KG) *
              </label>
              <input
                type="number"
                step="0.01"
                placeholder={`Max ${availableWeightAtOrigin} KG`}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white font-mono font-bold focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MovementStatus)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono font-semibold"
              >
                <option value="Completed">Completed</option>
                <option value="In Process">In Process</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {/* 7. Remarks */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Remarks (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Gate pass #104, partial drawing batch"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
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
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 transition-all font-mono"
            >
              {isSubmitting ? 'Saving...' : 'Record Movement'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
