'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ShieldAlert, 
  Search, 
  TrendingDown, 
  CheckCircle2, 
  ExternalLink,
  Lock,
  ArrowRight,
  Factory
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { calculatePurchaseStock, formatWeight, shortUuid } from '@/lib/utils';

export default function LossManagementPage() {
  const { purchases, movements, companies, markPurchaseCompleted } = useCoilStore();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [supplierFilter, setSupplierFilter] = useState<string>('ALL');

  const supplierCompanies = companies.filter((c) => c.company_type === 'Supplier');

  /**
   * Process all purchases according to Business Rules:
   * 1. Loss = Supplier Invoice Weight - Total Weight Received at Factory.
   * 2. Loss is calculated ONLY ONCE after clicking "Mark Invoice as Completed".
   * 3. Zero loss calculated during dispatches or intermediate stages.
   */
  const processedData = purchases.map((p) => {
    const stock = calculatePurchaseStock(p, movements);
    const supplier = companies.find((c) => c.company_id === p.supplier_id);
    const supplierName = supplier?.company_name || 'Supplier';

    const factoryReceived = stock.factory;
    const isCompleted = p.status === 'Completed';

    // Calculate loss ONLY when marked completed
    const lossKg = isCompleted ? Math.max(0, p.purchased_weight - factoryReceived) : 0;
    const lossPct = isCompleted && p.purchased_weight > 0 ? (lossKg / p.purchased_weight) * 100 : 0;

    return {
      purchase: p,
      supplierName,
      purchasedWeight: p.purchased_weight,
      factoryReceived,
      lossKg,
      lossPct,
      isCompleted,
    };
  });

  // Filter datasets
  const filteredData = processedData.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const p = item.purchase;
    const matchSearch =
      !q ||
      p.purchase_id.toLowerCase().includes(q) ||
      p.invoice_number.toLowerCase().includes(q) ||
      p.grade.toLowerCase().includes(q) ||
      item.supplierName.toLowerCase().includes(q);
    const matchSupplier = supplierFilter === 'ALL' || p.supplier_id === supplierFilter;
    return matchSearch && matchSupplier;
  });

  // Split into completed vs pending completion
  const completedInvoices = filteredData.filter((item) => item.isCompleted);
  const pendingInvoices = filteredData.filter((item) => !item.isCompleted);

  // Totals for completed invoices
  const totalCompletedPurchased = completedInvoices.reduce((s, d) => s + d.purchasedWeight, 0);
  const totalCompletedFactoryReceived = completedInvoices.reduce((s, d) => s + d.factoryReceived, 0);
  const totalCompletedLossKg = completedInvoices.reduce((s, d) => s + d.lossKg, 0);
  const overallLossPct =
    totalCompletedPurchased > 0 ? (totalCompletedLossKg / totalCompletedPurchased) * 100 : 0;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto w-full">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-6 w-6 text-rose-400" />
                <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight uppercase">
                  COMPLETED LOSS MANAGEMENT SYSTEM
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Material arrival at Factory is the final destination. Loss (KG & %) is calculated strictly when an invoice is marked Completed.
              </p>
            </div>
          </div>

          {/* KPI Strip (Completed Invoices Metrics) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="erp-card rounded-2xl p-4 border border-indigo-500/20 bg-slate-900/80 space-y-1">
              <span className="text-[11px] font-mono text-indigo-400 uppercase font-semibold">Completed Invoices Weight</span>
              <div className="text-xl font-extrabold text-white font-mono">{formatWeight(totalCompletedPurchased)}</div>
              <p className="text-[10px] text-slate-400">{completedInvoices.length} invoices completed</p>
            </div>

            <div className="erp-card rounded-2xl p-4 border border-emerald-500/30 bg-slate-900/80 space-y-1">
              <span className="text-[11px] font-mono text-emerald-400 uppercase font-semibold">Factory Final Storage</span>
              <div className="text-xl font-extrabold text-emerald-400 font-mono">{formatWeight(totalCompletedFactoryReceived)}</div>
              <p className="text-[10px] text-slate-400">Total received at factory</p>
            </div>

            <div className="erp-card rounded-2xl p-4 border border-rose-500/30 bg-slate-900/80 space-y-1">
              <span className="text-[11px] font-mono text-rose-400 uppercase font-semibold">Total Scale Loss (KG)</span>
              <div className="text-xl font-extrabold text-rose-400 font-mono">{formatWeight(totalCompletedLossKg)}</div>
              <p className="text-[10px] text-slate-400">Supplier Wt − Factory Rec'd</p>
            </div>

            <div className="erp-card rounded-2xl p-4 border border-rose-500/30 bg-slate-900/80 space-y-1">
              <span className="text-[11px] font-mono text-rose-400 uppercase font-semibold">Overall Loss (%)</span>
              <div className="text-xl font-extrabold text-rose-300 font-mono">{overallLossPct.toFixed(2)}%</div>
              <p className="text-[10px] text-slate-400">Average scale loss %</p>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="erp-card rounded-2xl p-4 border border-slate-800 bg-slate-900/90">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative sm:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search Purchase ID, Invoice #, Grade, Supplier..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>
              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="ALL">All Suppliers</option>
                {supplierCompanies.map((s) => (
                  <option key={s.company_id} value={s.company_id}>{s.company_name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Section 1: COMPLETED INVOICES LOSS LEDGER */}
          <div className="erp-card rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/90 space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                    COMPLETED INVOICES LOSS AUDIT LEDGER
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Locked invoices with finalized Loss (KG) and Loss (%) calculation
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {completedInvoices.length} Invoices
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider bg-slate-950">
                    <th className="py-3 px-4">Purchase ID / Invoice</th>
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-4">Grade & Dia</th>
                    <th className="py-3 px-4 text-right">Supplier Invoice Wt (kg)</th>
                    <th className="py-3 px-4 text-right">Factory Final Storage (kg)</th>
                    <th className="py-3 px-4 text-right">Final Loss (kg)</th>
                    <th className="py-3 px-4 text-right">Loss (%)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {completedInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-500 font-mono text-xs">
                        No completed invoices found matching search filters.
                      </td>
                    </tr>
                  ) : (
                    completedInvoices.map((d) => (
                      <tr key={d.purchase.purchase_id} className="hover:bg-slate-800/50 transition-colors">

                        <td className="py-3 px-4 font-mono">
                          <Link
                            href={`/purchases/${d.purchase.purchase_id}`}
                            className="font-bold text-emerald-400 hover:underline flex items-center gap-1"
                          >
                            <span>{shortUuid(d.purchase.purchase_id)}</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                          <div className="text-[10px] text-slate-400">{d.purchase.invoice_number}</div>
                        </td>

                        <td className="py-3 px-4 font-semibold text-slate-200">
                          {d.supplierName}
                        </td>

                        <td className="py-3 px-4 font-mono">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                            {d.purchase.grade} ({d.purchase.input_diameter}mm)
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-white whitespace-nowrap">
                          {formatWeight(d.purchasedWeight)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                          {formatWeight(d.factoryReceived)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-black text-rose-400 whitespace-nowrap text-sm">
                          {d.lossKg > 0 ? (
                            <span className="flex items-center justify-end gap-1">
                              <TrendingDown className="h-3.5 w-3.5" />
                              {formatWeight(d.lossKg)}
                            </span>
                          ) : (
                            <span className="text-emerald-400">0 kg</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-rose-300 whitespace-nowrap">
                          {d.lossPct > 0 ? `${d.lossPct.toFixed(2)}%` : '0.00%'}
                        </td>

                        <td className="py-3 px-4 text-center font-mono">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-1">
                            <Lock className="h-3 w-3" />
                            <span>Completed & Locked</span>
                          </span>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>

                {completedInvoices.length > 0 && (
                  <tfoot>
                    <tr className="border-t border-slate-700 bg-slate-950 font-mono font-black text-xs">
                      <td colSpan={3} className="py-3 px-4 text-slate-300">TOTAL COMPLETED ({completedInvoices.length} INVOICES)</td>
                      <td className="py-3 px-4 text-right text-white">{formatWeight(totalCompletedPurchased)}</td>
                      <td className="py-3 px-4 text-right text-emerald-400">{formatWeight(totalCompletedFactoryReceived)}</td>
                      <td className="py-3 px-4 text-right text-rose-400">{formatWeight(totalCompletedLossKg)}</td>
                      <td className="py-3 px-4 text-right text-rose-300">{overallLossPct.toFixed(2)}%</td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}

              </table>
            </div>
          </div>

          {/* Section 2: ACTIVE INVOICES READY FOR COMPLETION */}
          {pendingInvoices.length > 0 && (
            <div className="erp-card rounded-2xl border border-indigo-500/30 overflow-hidden bg-slate-900/90 space-y-4 p-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Factory className="h-5 w-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                      ACTIVE INVOICES READY TO MARK AS COMPLETED
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      When all wire drawing and factory receipts are finished, click "Mark Invoice as Completed" to finalize scale loss
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider bg-slate-950">
                      <th className="py-3 px-4">Purchase ID / Invoice</th>
                      <th className="py-3 px-4">Supplier</th>
                      <th className="py-3 px-4">Grade</th>
                      <th className="py-3 px-4 text-right">Supplier Invoice Wt</th>
                      <th className="py-3 px-4 text-right">Factory Rec'd So Far</th>
                      <th className="py-3 px-4 text-right">Current Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans">
                    {pendingInvoices.map((item) => (
                      <tr key={item.purchase.purchase_id} className="hover:bg-slate-800/40 transition-colors">
                        
                        <td className="py-3 px-4 font-mono">
                          <Link
                            href={`/purchases/${item.purchase.purchase_id}`}
                            className="font-bold text-indigo-400 hover:underline flex items-center gap-1"
                          >
                            <span>{shortUuid(item.purchase.purchase_id)}</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                          <div className="text-[10px] text-slate-400">{item.purchase.invoice_number}</div>
                        </td>

                        <td className="py-3 px-4 font-semibold text-slate-200">
                          {item.supplierName}
                        </td>

                        <td className="py-3 px-4 font-mono">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                            {item.purchase.grade}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-white">
                          {formatWeight(item.purchasedWeight)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                          {formatWeight(item.factoryReceived)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            {item.purchase.status}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => markPurchaseCompleted(item.purchase.purchase_id)}
                            className="rounded-lg bg-emerald-600 border border-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-md hover:bg-emerald-500 transition-all font-mono inline-flex items-center gap-1"
                          >
                            <span>✅ Mark Invoice as Completed</span>
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
