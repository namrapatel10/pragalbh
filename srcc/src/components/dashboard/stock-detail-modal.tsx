'use client';

import React, { useState } from 'react';
import { X, Search, CheckCircle2 } from 'lucide-react';
import { Company, Movement, Purchase, StockCardType } from '@/lib/types';
import { calculatePurchaseStock, formatWeight, getCurrentLocation } from '@/lib/utils';

interface StockDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardType?: StockCardType | null;
  purchases: Purchase[];
  movements: Movement[];
  companies: Company[];
}

export const StockDetailModal: React.FC<StockDetailModalProps> = ({
  isOpen,
  onClose,
  purchases,
  movements,
  companies,
}) => {
  const [searchInvoice, setSearchInvoice] = useState<string>('');
  const [supplierFilter, setSupplierFilter] = useState<string>('ALL');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [diameterFilter, setDiameterFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  if (!isOpen) return null;

  const supplierCompanies = companies.filter((c) => c.company_type === 'Supplier');
  const uniqueGrades = Array.from(new Set(purchases.map((p) => p.grade)));
  const uniqueDiameters = Array.from(new Set(purchases.map((p) => p.input_diameter.toString())));

  // Build table rows — one row per purchase that has available stock
  const allRows = purchases
    .map((p) => {
      const stock = calculatePurchaseStock(p, movements);
      const supplierName = p.supplier?.company_name || companies.find(c => c.company_id === p.supplier_id)?.company_name || 'N/A';
      return {
        purchase: p,
        stock,
        supplierName,
        currentLocation: getCurrentLocation(stock),
        availableWeight: stock.available_stock,
      };
    })
    .filter((row) => row.availableWeight > 0);

  // Apply filters
  const filteredRows = allRows.filter((row) => {
    const p = row.purchase;
    const q = searchInvoice.toLowerCase().trim();
    const matchSearch =
      !q ||
      p.invoice_number.toLowerCase().includes(q) ||
      p.grade.toLowerCase().includes(q) ||
      row.supplierName.toLowerCase().includes(q);
    const matchSupplier = supplierFilter === 'ALL' || p.supplier_id === supplierFilter;
    const matchGrade = gradeFilter === 'ALL' || p.grade === gradeFilter;
    const matchDia = diameterFilter === 'ALL' || p.input_diameter.toString() === diameterFilter;
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchSearch && matchSupplier && matchGrade && matchDia && matchStatus;
  });

  const totalAvailable = filteredRows.reduce((sum, r) => sum + r.availableWeight, 0);

  // Status badge styles
  const statusStyle = (status: string) => {
    if (status === 'Open') return 'bg-slate-700/60 text-slate-300 border-slate-600';
    if (status === 'In Transit') return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
    return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
  };

  // Location badge styles
  const locationStyle = (loc: string) => {
    if (loc === 'Supplier') return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
    if (loc === 'Annealing') return 'bg-orange-500/10 text-orange-300 border-orange-500/30';
    if (loc === 'Wire Draw') return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
    return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="erp-card w-full max-w-5xl rounded-2xl p-6 shadow-2xl border border-slate-700 space-y-5 animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white font-mono tracking-tight">
                  AVAILABLE STOCK
                </h3>
                <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-mono font-bold text-cyan-300">
                  {formatWeight(totalAvailable)} Total
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Material currently at Supplier, Annealing, or Wire Draw — not yet at Factory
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

        {/* Filter Bar */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Invoice, Grade, Supplier..."
                value={searchInvoice}
                onChange={(e) => setSearchInvoice(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono"
              />
            </div>

            {/* Supplier */}
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
            >
              <option value="ALL">All Suppliers</option>
              {supplierCompanies.map((s) => (
                <option key={s.company_id} value={s.company_id}>{s.company_name}</option>
              ))}
            </select>

            {/* Grade */}
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
            >
              <option value="ALL">All Grades</option>
              {uniqueGrades.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>

            {/* Diameter */}
            <select
              value={diameterFilter}
              onChange={(e) => setDiameterFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
            >
              <option value="ALL">All Diameters</option>
              {uniqueDiameters.map((d) => (
                <option key={d} value={d}>{d} mm</option>
              ))}
            </select>

            {/* Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
            >
              <option value="ALL">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Transit">In Transit</option>
              <option value="Completed">Completed</option>
            </select>

          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto max-h-[55vh]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-900 border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider z-10">
              <tr>
                <th className="py-2.5 px-3">Invoice #</th>
                <th className="py-2.5 px-3">Supplier</th>
                <th className="py-2.5 px-3">Grade</th>
                <th className="py-2.5 px-3 text-center">Diameter (MM)</th>
                <th className="py-2.5 px-3 text-right">Weight</th>
                <th className="py-2.5 px-3 text-center">Current Location</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 font-mono text-xs">
                    No available stock matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map(({ purchase: p, availableWeight, currentLocation, supplierName }) => (
                  <tr key={p.purchase_id} className="hover:bg-slate-900/60 transition-colors">

                    <td className="py-2.5 px-3 font-mono font-bold text-white whitespace-nowrap">
                      {p.invoice_number}
                    </td>

                    <td className="py-2.5 px-3 text-slate-300 max-w-[150px] truncate">
                      {supplierName}
                    </td>

                    <td className="py-2.5 px-3 font-bold text-slate-200 whitespace-nowrap">
                      {p.grade}
                    </td>

                    <td className="py-2.5 px-3 text-center font-mono text-white whitespace-nowrap">
                      {p.input_diameter} mm
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono font-black text-cyan-300 whitespace-nowrap">
                      {formatWeight(availableWeight)}
                    </td>

                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className={`rounded border px-2 py-0.5 font-mono font-bold text-[10px] ${locationStyle(currentLocation)}`}>
                        {currentLocation}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className={`rounded border px-2 py-0.5 font-mono font-bold text-[10px] ${statusStyle(p.status)}`}>
                        {p.status}
                      </span>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-mono text-slate-400">
          <span>Showing {filteredRows.length} of {allRows.length} invoices with available stock</span>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
