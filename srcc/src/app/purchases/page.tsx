'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Filter, 
  PlusCircle, 
  ArrowLeftRight, 
  ShoppingCart, 
  ExternalLink,
  Building2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Flame,
  Factory,
  Warehouse
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { PurchaseModal } from '@/components/purchases/purchase-modal';
import { MovementModal } from '@/components/purchases/movement-modal';
import { calculatePurchaseStock, formatDate, formatWeight, shortUuid } from '@/lib/utils';

export default function PurchasesPage() {
  const {
    companies,
    purchases,
    movements,
    addPurchase,
    addMovement,
    markPurchaseCompleted,
  } = useCoilStore();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [supplierFilter, setSupplierFilter] = useState<string>('ALL');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [locationFilter, setLocationFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState<boolean>(false);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState<boolean>(false);
  const [selectedPurchaseIdForMovement, setSelectedPurchaseIdForMovement] = useState<string>('');

  // Extract unique grades for filter dropdown
  const uniqueGrades = Array.from(new Set(purchases.map((p) => p.grade)));
  const supplierCompanies = companies.filter((c) => c.company_type === 'Supplier');

  // Filter purchases dynamically
  const filteredPurchases = purchases.filter((p) => {
    const stock = calculatePurchaseStock(p, movements);
    const supplierName = p.supplier?.company_name || '';
    const query = searchQuery.toLowerCase().trim();

    // 1. Search Query Match
    const matchesSearch =
      !query ||
      p.purchase_id.toLowerCase().includes(query) ||
      p.invoice_number.toLowerCase().includes(query) ||
      p.grade.toLowerCase().includes(query) ||
      p.input_diameter.toString().includes(query) ||
      supplierName.toLowerCase().includes(query);

    // 2. Supplier Filter
    const matchesSupplier = supplierFilter === 'ALL' || p.supplier_id === supplierFilter;

    // 3. Grade Filter
    const matchesGrade = gradeFilter === 'ALL' || p.grade === gradeFilter;

    // 4. Status Filter
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;

    // 5. Current Location Filter (has stock present at location)
    let matchesLocation = true;
    if (locationFilter === 'Supplier') matchesLocation = stock.supplier > 0;
    else if (locationFilter === 'Annealing') matchesLocation = stock.annealing > 0;
    else if (locationFilter === 'Wire Draw') matchesLocation = stock.wire_draw > 0;
    else if (locationFilter === 'Factory') matchesLocation = stock.factory > 0;

    return matchesSearch && matchesSupplier && matchesGrade && matchesStatus && matchesLocation;
  });

  const handleOpenMovementModal = (purchaseId: string) => {
    setSelectedPurchaseIdForMovement(purchaseId);
    setIsMovementModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      
      <Navbar
        onOpenNewPurchase={() => setIsPurchaseModalOpen(true)}
        onOpenNewMovement={() => setIsMovementModalOpen(true)}
      />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          
          {/* Title Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight flex items-center gap-2">
                <ShoppingCart className="h-6 w-6 text-indigo-400" />
                PURCHASE ORDERS & STOCK POSITIONS
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Filter raw material purchases, view dynamic stage balances, and trigger dispatches.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPurchaseModalOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-500 hover:to-blue-500 transition-all font-mono"
              >
                <PlusCircle className="h-4 w-4" />
                <span>New Purchase</span>
              </button>
            </div>
          </div>

          {/* Search & Multi-Filter Bar */}
          <div className="erp-card rounded-2xl p-4 space-y-4 border border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              
              {/* Live Search Input */}
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search Purchase ID, Invoice, Supplier, Grade, Dia (mm)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    <XCircle className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Filter by Supplier */}
              <div>
                <select
                  value={supplierFilter}
                  onChange={(e) => setSupplierFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Suppliers</option>
                  {supplierCompanies.map((s) => (
                    <option key={s.company_id} value={s.company_id}>
                      {s.company_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Grade */}
              <div>
                <select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Steel Grades</option>
                  {uniqueGrades.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Active Location */}
              <div>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Locations</option>
                  <option value="Supplier">Has Supplier Stock</option>
                  <option value="Annealing">Has Annealing Stock</option>
                  <option value="Wire Draw">Has Wire Draw Stock</option>
                  <option value="Factory">Has Factory Stock</option>
                </select>
              </div>

            </div>

            {/* Filter Pills Reset */}
            {(searchQuery || supplierFilter !== 'ALL' || gradeFilter !== 'ALL' || locationFilter !== 'ALL' || statusFilter !== 'ALL') && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <span className="text-slate-400 font-mono">
                  Found <strong className="text-indigo-400">{filteredPurchases.length}</strong> purchases matching filters
                </span>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSupplierFilter('ALL');
                    setGradeFilter('ALL');
                    setLocationFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                  className="text-indigo-400 hover:text-indigo-300 font-mono font-semibold hover:underline text-[11px]"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>

          {/* High Density ERP Purchases Table */}
          <div className="erp-card rounded-2xl p-6 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-3">Purchase Ref</th>
                    <th className="py-3 px-3">Invoice #</th>
                    <th className="py-3 px-3">Supplier</th>
                    <th className="py-3 px-3">Grade & Dia</th>
                    <th className="py-3 px-3 text-right">Purchased</th>
                    <th className="py-3 px-3 text-center">Annealing?</th>
                    <th className="py-3 px-3 text-center">Supplier Stock</th>
                    <th className="py-3 px-3 text-center">Annealing Stock</th>
                    <th className="py-3 px-3 text-center">Wire Draw Stock</th>
                    <th className="py-3 px-3 text-center">Factory Stock</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filteredPurchases.map((p) => {
                    const stock = calculatePurchaseStock(p, movements);
                    return (
                      <tr key={p.purchase_id} className="hover:bg-slate-900/50 transition-colors">
                        
                        {/* Purchase Ref */}
                        <td className="py-3 px-3 font-mono">
                          <Link
                            href={`/purchases/${p.purchase_id}`}
                            className="font-bold text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1"
                          >
                            <span>{shortUuid(p.purchase_id)}</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                          <div className="text-[10px] text-slate-500">{formatDate(p.purchase_date)}</div>
                        </td>

                        {/* Invoice Number */}
                        <td className="py-3 px-3 font-mono font-semibold text-white whitespace-nowrap">
                          {p.invoice_number}
                        </td>

                        {/* Supplier */}
                        <td className="py-3 px-3 text-slate-300 max-w-[150px] truncate">
                          {p.supplier?.company_name || 'N/A'}
                        </td>

                        {/* Grade & Diameter */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-bold text-slate-200">{p.grade}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{p.input_diameter} mm</div>
                        </td>

                        {/* Purchased Weight */}
                        <td className="py-3 px-3 text-right font-mono font-bold text-white whitespace-nowrap">
                          {formatWeight(p.purchased_weight)}
                        </td>

                        {/* Annealing Required */}
                        <td className="py-3 px-3 text-center whitespace-nowrap font-mono text-[10px]">
                          {p.annealing_required ? (
                            <span className="rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 font-bold">
                              YES
                            </span>
                          ) : (
                            <span className="rounded bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5">
                              BYPASS
                            </span>
                          )}
                        </td>

                        {/* Supplier Stock */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span className={`font-mono text-xs font-bold ${stock.supplier > 0 ? 'text-amber-400' : 'text-slate-600'}`}>
                            {formatWeight(stock.supplier)}
                          </span>
                        </td>

                        {/* Annealing Stock */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span className={`font-mono text-xs font-bold ${stock.annealing > 0 ? 'text-orange-400' : 'text-slate-600'}`}>
                            {formatWeight(stock.annealing)}
                          </span>
                        </td>

                        {/* Wire Draw Stock */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span className={`font-mono text-xs font-bold ${stock.wire_draw > 0 ? 'text-blue-400' : 'text-slate-600'}`}>
                            {formatWeight(stock.wire_draw)}
                          </span>
                        </td>

                        {/* Factory Stock */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span className={`font-mono text-xs font-bold ${stock.factory > 0 ? 'text-emerald-400' : 'text-slate-600'}`}>
                            {formatWeight(stock.factory)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            {p.status === 'Completed' ? (
                              <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold text-emerald-400 font-mono flex items-center gap-1">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Completed ({stock.total_loss} kg loss)</span>
                              </span>
                            ) : (
                              <>
                                <button
                                  onClick={() => markPurchaseCompleted(p.purchase_id)}
                                  className="rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-600 hover:text-white transition-all font-mono shadow-sm"
                                  title="Mark all wire drawing work as completed, lock invoice & calculate final loss"
                                >
                                  ✅ Mark Completed
                                </button>
                                <button
                                  onClick={() => handleOpenMovementModal(p.purchase_id)}
                                  className="rounded-lg bg-indigo-600/20 border border-indigo-500/30 px-2.5 py-1 text-[11px] font-bold text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all font-mono"
                                >
                                  Dispatch
                                </button>
                              </>
                            )}
                            <Link
                              href={`/purchases/${p.purchase_id}`}
                              className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-mono"
                            >
                              Details
                            </Link>
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>

      {/* Modals */}
      <PurchaseModal
        isOpen={isPurchaseModalOpen}
        onClose={() => setIsPurchaseModalOpen(false)}
        companies={companies}
        onSave={addPurchase}
      />

      <MovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        purchases={purchases}
        companies={companies}
        movements={movements}
        onSave={addMovement}
        defaultPurchaseId={selectedPurchaseIdForMovement}
      />

    </div>
  );
}
