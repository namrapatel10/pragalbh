'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Trash2,
  PlusCircle,
  ArrowLeftRight,
  Sparkles,
  AlertTriangle,
  PackageCheck,
  Factory,
  Building2,
  Flame,
  Zap,
  Clock,
  FileText,
  Search,
  ExternalLink,
  Filter,
  ArrowRight,
  Layers,
  History,
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { RecentMovements } from '@/components/dashboard/recent-movements';
import { MovementModal } from '@/components/purchases/movement-modal';
import { PurchaseModal } from '@/components/purchases/purchase-modal';
import { calculatePurchaseStock, formatDate, formatWeight, getCurrentLocation, shortUuid } from '@/lib/utils';
import { LocationType } from '@/lib/types';

export type DashboardTab = 'TOTAL' | 'SUPPLIER' | 'ANNEALING' | 'WIRE_DRAW' | 'FACTORY' | 'PENDING';

export default function DashboardPage() {
  const {
    companies,
    purchases,
    movements,
    loading,
    addPurchase,
    addMovement,
    resetEverythingToZero,
    getDashboardMetrics,
  } = useCoilStore();

  const [activeTab, setActiveTab] = useState<DashboardTab>('SUPPLIER');
  const [showRecentMovements, setShowRecentMovements] = useState<boolean>(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [supplierFilter, setSupplierFilter] = useState<string>('ALL');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [inputDiaFilter, setInputDiaFilter] = useState<string>('ALL');
  const [outputDiaFilter, setOutputDiaFilter] = useState<string>('ALL');
  const [companyFilter, setCompanyFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [isMovementModalOpen, setIsMovementModalOpen] = useState<boolean>(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState<boolean>(false);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  const metrics = getDashboardMetrics();

  const handleResetConfirm = async () => {
    await resetEverythingToZero();
    setShowResetConfirm(false);
  };

  // Extract unique values for filters
  const supplierCompanies = useMemo(
    () => companies.filter((c) => c.company_type === 'Supplier'),
    [companies]
  );
  const uniqueGrades = useMemo(
    () => Array.from(new Set(purchases.map((p) => p.grade))),
    [purchases]
  );
  const uniqueInputDias = useMemo(
    () => Array.from(new Set(purchases.map((p) => p.input_diameter.toString()))),
    [purchases]
  );
  const uniqueOutputDias = useMemo(
    () =>
      Array.from(
        new Set(
          purchases
            .map((p) => p.output_diameter?.toString())
            .filter((d): d is string => Boolean(d))
        )
      ),
    [purchases]
  );

  // Compute dataset for the active tab
  const tableData = useMemo(() => {
    return purchases.map((p) => {
      const stock = calculatePurchaseStock(p, movements);
      const supplier = companies.find((c) => c.company_id === p.supplier_id);
      const supplierName = supplier?.company_name || 'Supplier';
      const currentLocation = getCurrentLocation(stock);

      // Sent weight from supplier
      const totalSentFromSupplier = movements
        .filter((m) => m.purchase_id === p.purchase_id && m.from_location === 'Supplier')
        .reduce((sum, m) => sum + (m.weight || 0), 0);

      // Annealing calculations
      const annealingMovsRec = movements.filter(
        (m) => m.purchase_id === p.purchase_id && m.to_location === 'Annealing'
      );
      const annealingReceived = annealingMovsRec.reduce((sum, m) => sum + (m.weight || 0), 0);
      const annealingMovsSent = movements.filter(
        (m) => m.purchase_id === p.purchase_id && m.from_location === 'Annealing'
      );
      const annealingSentToWireDraw = annealingMovsSent.reduce((sum, m) => sum + (m.weight || 0), 0);
      const annealingCompanyObj = companies.find(
        (c) => c.company_id === annealingMovsRec[annealingMovsRec.length - 1]?.company_id
      );
      const annealingCompanyName = annealingCompanyObj?.company_name || 'Annealing Partner';

      // Wire Draw calculations
      const wireDrawMovsRec = movements.filter(
        (m) => m.purchase_id === p.purchase_id && m.to_location === 'Wire Draw'
      );
      const wireDrawReceived = wireDrawMovsRec.reduce((sum, m) => sum + (m.weight || 0), 0);
      const wireDrawMovsSent = movements.filter(
        (m) => m.purchase_id === p.purchase_id && m.from_location === 'Wire Draw'
      );
      const wireDrawSentToFactory = wireDrawMovsSent.reduce((sum, m) => sum + (m.weight || 0), 0);
      const lastWireDrawMov = wireDrawMovsRec[wireDrawMovsRec.length - 1];
      const wireDrawCompanyObj = companies.find((c) => c.company_id === lastWireDrawMov?.company_id);
      const wireDrawCompanyName = wireDrawCompanyObj?.company_name || 'Wire Draw Processor';
      const outputDia = lastWireDrawMov?.output_diameter || p.output_diameter || null;

      // Factory calculations
      const factoryMovs = movements.filter(
        (m) => m.purchase_id === p.purchase_id && m.to_location === 'Factory'
      );
      const factoryReceived = factoryMovs.reduce((sum, m) => sum + (m.weight || 0), 0);
      const lastFactoryDate = factoryMovs[factoryMovs.length - 1]?.movement_date || null;

      // Pending
      const pendingQty = Math.max(0, p.purchased_weight - factoryReceived);

      // Current Company holding material
      let currentCompany = supplierName;
      if (stock.wire_draw > 0) currentCompany = wireDrawCompanyName;
      else if (stock.annealing > 0) currentCompany = annealingCompanyName;
      else if (stock.factory > 0) currentCompany = 'Main Factory';

      return {
        purchase: p,
        stock,
        supplierName,
        currentLocation,
        totalSentFromSupplier,
        annealingReceived,
        annealingSentToWireDraw,
        annealingCompanyName,
        wireDrawReceived,
        wireDrawSentToFactory,
        wireDrawCompanyName,
        outputDia,
        factoryReceived,
        lastFactoryDate,
        pendingQty,
        currentCompany,
      };
    });
  }, [purchases, movements, companies]);

  // Filter dataset by activeTab and search/filters
  const filteredRows = useMemo(() => {
    return tableData.filter((row) => {
      const p = row.purchase;

      // Tab filtering
      if (activeTab === 'SUPPLIER' && row.stock.supplier <= 0) return false;
      if (activeTab === 'ANNEALING' && row.stock.annealing <= 0) return false;
      if (activeTab === 'WIRE_DRAW' && row.stock.wire_draw <= 0) return false;
      if (activeTab === 'FACTORY' && row.factoryReceived <= 0) return false;
      if (activeTab === 'PENDING' && row.pendingQty <= 0) return false;

      // Search query
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        p.purchase_id.toLowerCase().includes(q) ||
        p.invoice_number.toLowerCase().includes(q) ||
        p.grade.toLowerCase().includes(q) ||
        row.supplierName.toLowerCase().includes(q) ||
        row.currentCompany.toLowerCase().includes(q);

      // Dropdown filters
      const matchSupplier = supplierFilter === 'ALL' || p.supplier_id === supplierFilter;
      const matchGrade = gradeFilter === 'ALL' || p.grade === gradeFilter;
      const matchInputDia = inputDiaFilter === 'ALL' || p.input_diameter.toString() === inputDiaFilter;
      const matchOutputDia =
        outputDiaFilter === 'ALL' || (row.outputDia && row.outputDia.toString() === outputDiaFilter);
      const matchCompany =
        companyFilter === 'ALL' ||
        p.supplier_id === companyFilter ||
        movements.some((m) => m.purchase_id === p.purchase_id && m.company_id === companyFilter);
      const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;

      return (
        matchSearch &&
        matchSupplier &&
        matchGrade &&
        matchInputDia &&
        matchOutputDia &&
        matchCompany &&
        matchStatus
      );
    });
  }, [
    tableData,
    activeTab,
    searchQuery,
    supplierFilter,
    gradeFilter,
    inputDiaFilter,
    outputDiaFilter,
    companyFilter,
    statusFilter,
    movements,
  ]);

  // Total weight for active filtered table
  const activeTotalWeight = useMemo(() => {
    return filteredRows.reduce((sum, r) => {
      if (activeTab === 'SUPPLIER') return sum + r.stock.supplier;
      if (activeTab === 'ANNEALING') return sum + r.stock.annealing;
      if (activeTab === 'WIRE_DRAW') return sum + r.stock.wire_draw;
      if (activeTab === 'FACTORY') return sum + r.factoryReceived;
      if (activeTab === 'PENDING') return sum + r.pendingQty;
      return sum + r.purchase.purchased_weight;
    }, 0);
  }, [filteredRows, activeTab]);

  const tabTitle = (tab: DashboardTab) => {
    switch (tab) {
      case 'TOTAL':
        return 'Total Purchased Stock Inventory';
      case 'SUPPLIER':
        return 'Raw Material Stock Lying at Suppliers';
      case 'ANNEALING':
        return 'Material Currently in Annealing Process';
      case 'WIRE_DRAW':
        return 'Material Currently in Wire Drawing Stage';
      case 'FACTORY':
        return 'Finished & Drawn Coil Received in Factory';
      case 'PENDING':
        return 'Pending Deliveries & In-Transit Purchases';
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">

      {/* Top Navbar */}
      <Navbar
        onOpenNewPurchase={() => setIsPurchaseModalOpen(true)}
        onOpenNewMovement={() => setIsMovementModalOpen(true)}
      />

      <div className="flex flex-1">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto w-full">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                  RAW MATERIAL CONTROL CENTER
                </h1>
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                  <Sparkles className="h-3 w-3" /> Live ERP
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 font-sans">
                Pragalbh Overseas · Interactive Single-Table Inventory Dashboard
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Reset */}
              <button
                onClick={() => setShowResetConfirm(true)}
                className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500 hover:text-white transition-all font-mono"
                title="Wipe all inventory data to 0 kg"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>

              <button
                onClick={() => setIsPurchaseModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 hover:text-white transition-all font-mono"
              >
                <PlusCircle className="h-4 w-4 text-indigo-400" />
                <span>New Purchase</span>
              </button>

              <button
                onClick={() => setIsMovementModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all font-mono"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>Record Movement</span>
              </button>
            </div>
          </div>

          {/* ─── Reset Confirmation Modal ─── */}
          {showResetConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
              <div className="erp-card max-w-md w-full rounded-2xl p-6 border border-rose-500/40 space-y-4 shadow-2xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white font-mono">CONFIRM RESET</h3>
                    <p className="text-xs text-rose-400 font-medium">Wipe all purchase & movement history</p>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  This will permanently set all inventory stock balances to{' '}
                  <strong className="text-white font-mono">0 kg</strong>.
                </p>
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleResetConfirm}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 font-mono shadow-lg shadow-rose-600/30"
                  >
                    Yes, Wipe Everything
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─── CLICKABLE KPI CARDS (MAIN INTERACTIVE CONTROL PANEL) ─── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">

            {/* 1. Total Purchased Stock */}
            <button
              onClick={() => setActiveTab('TOTAL')}
              className={`erp-card rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden ${
                activeTab === 'TOTAL'
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10 ring-2 ring-indigo-500/40'
                  : 'border-slate-800 bg-slate-900/80 hover:border-indigo-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase text-indigo-400">Total Purchased</span>
                <PackageCheck className="h-4 w-4 text-indigo-400" />
              </div>
              <div className="text-xl font-black text-white font-mono">
                {formatWeight(metrics.totalPurchased)}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                {purchases.length} total invoices
              </div>
            </button>

            {/* 2. Stock at Supplier */}
            <button
              onClick={() => setActiveTab('SUPPLIER')}
              className={`erp-card rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden ${
                activeTab === 'SUPPLIER'
                  ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10 ring-2 ring-amber-500/40'
                  : 'border-slate-800 bg-slate-900/80 hover:border-amber-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase text-amber-400">At Supplier</span>
                <Building2 className="h-4 w-4 text-amber-400" />
              </div>
              <div className="text-xl font-black text-white font-mono">
                {formatWeight(metrics.supplierStock)}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                Lying at raw rod mills
              </div>
            </button>

            {/* 3. Stock in Annealing */}
            <button
              onClick={() => setActiveTab('ANNEALING')}
              className={`erp-card rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden ${
                activeTab === 'ANNEALING'
                  ? 'border-orange-500 bg-orange-500/10 shadow-lg shadow-orange-500/10 ring-2 ring-orange-500/40'
                  : 'border-slate-800 bg-slate-900/80 hover:border-orange-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase text-orange-400">In Annealing</span>
                <Flame className="h-4 w-4 text-orange-400" />
              </div>
              <div className="text-xl font-black text-white font-mono">
                {formatWeight(metrics.annealingStock)}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                In heat treatment
              </div>
            </button>

            {/* 4. Stock in Wire Draw */}
            <button
              onClick={() => setActiveTab('WIRE_DRAW')}
              className={`erp-card rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden ${
                activeTab === 'WIRE_DRAW'
                  ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/40'
                  : 'border-slate-800 bg-slate-900/80 hover:border-blue-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase text-blue-400">In Wire Draw</span>
                <Zap className="h-4 w-4 text-blue-400" />
              </div>
              <div className="text-xl font-black text-white font-mono">
                {formatWeight(metrics.wireDrawStock)}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                In drawing process
              </div>
            </button>

            {/* 5. Stock Received in Factory */}
            <button
              onClick={() => setActiveTab('FACTORY')}
              className={`erp-card rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden ${
                activeTab === 'FACTORY'
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10 ring-2 ring-emerald-500/40'
                  : 'border-slate-800 bg-slate-900/80 hover:border-emerald-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase text-emerald-400">Factory Received</span>
                <Factory className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="text-xl font-black text-white font-mono">
                {formatWeight(metrics.factoryStock)}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                Finished coil in factory
              </div>
            </button>

            {/* 6. Pending Stock */}
            <button
              onClick={() => setActiveTab('PENDING')}
              className={`erp-card rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden ${
                activeTab === 'PENDING'
                  ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/10 ring-2 ring-purple-500/40'
                  : 'border-slate-800 bg-slate-900/80 hover:border-purple-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase text-purple-400">Pending Stock</span>
                <Clock className="h-4 w-4 text-purple-400" />
              </div>
              <div className="text-xl font-black text-white font-mono">
                {formatWeight(metrics.pendingStock)}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                Awaiting factory arrival
              </div>
            </button>

          </div>

          {/* ─── UNIFIED SEARCH & FILTER BAR ─── */}
          <div className="erp-card rounded-2xl p-4 border border-slate-800 space-y-3 bg-slate-900/90 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-indigo-400" />
                <h3 className="text-xs font-bold text-white font-mono uppercase tracking-tight">
                  SEARCH & FILTERS — {tabTitle(activeTab)}
                </h3>
              </div>
              <span className="text-[11px] font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-md">
                Showing {filteredRows.length} record{filteredRows.length !== 1 ? 's' : ''} ({formatWeight(activeTotalWeight)})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
              
              {/* Search */}
              <div className="relative col-span-1 sm:col-span-2 xl:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search Purchase ID, Invoice, Grade..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>

              {/* Supplier */}
              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="ALL">All Suppliers</option>
                {supplierCompanies.map((s) => (
                  <option key={s.company_id} value={s.company_id}>
                    {s.company_name}
                  </option>
                ))}
              </select>

              {/* Grade */}
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="ALL">All Grades</option>
                {uniqueGrades.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              {/* Input Dia */}
              <select
                value={inputDiaFilter}
                onChange={(e) => setInputDiaFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="ALL">Input Dia (All)</option>
                {uniqueInputDias.map((d) => (
                  <option key={d} value={d}>
                    {d} mm
                  </option>
                ))}
              </select>

              {/* Output Dia */}
              <select
                value={outputDiaFilter}
                onChange={(e) => setOutputDiaFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="ALL">Output Dia (All)</option>
                {uniqueOutputDias.map((d) => (
                  <option key={d} value={d}>
                    {d} mm
                  </option>
                ))}
              </select>

              {/* Status */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
              >
                <option value="ALL">Status (All)</option>
                <option value="Open">Open</option>
                <option value="In Transit">In Transit</option>
                <option value="Completed">Completed</option>
              </select>

            </div>
          </div>

          {/* ─── MAIN SINGLE DYNAMIC DATA TABLE ─── */}
          <div className="erp-card rounded-2xl p-5 border border-slate-800 bg-slate-900/90 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-indigo-400" />
                <div>
                  <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                    {tabTitle(activeTab)}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Live dynamic ERP view — updates instantly based on selected KPI card
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowRecentMovements(!showRecentMovements)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                    showRecentMovements
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <History className="h-3.5 w-3.5" />
                  <span>{showRecentMovements ? 'Hide Recent Movements' : 'Recent Movements'}</span>
                </button>
              </div>
            </div>

            {/* Dynamic Table Render */}
            <div className="overflow-x-auto min-h-[350px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider">

                    {activeTab === 'TOTAL' && (
                      <>
                        <th className="py-3 px-3">Purchase ID / Ref</th>
                        <th className="py-3 px-3">Supplier</th>
                        <th className="py-3 px-3">Invoice Number</th>
                        <th className="py-3 px-3">Grade</th>
                        <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                        <th className="py-3 px-3 text-center">Output Dia (mm)</th>
                        <th className="py-3 px-3 text-right">Purchased Weight (kg)</th>
                        <th className="py-3 px-3 text-center">Current Location</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </>
                    )}

                    {activeTab === 'SUPPLIER' && (
                      <>
                        <th className="py-3 px-3">Purchase ID / Ref</th>
                        <th className="py-3 px-3">Supplier Name</th>
                        <th className="py-3 px-3">Invoice Number</th>
                        <th className="py-3 px-3">Grade</th>
                        <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                        <th className="py-3 px-3 text-right">Purchased Weight (kg)</th>
                        <th className="py-3 px-3 text-right">Total Weight Sent (kg)</th>
                        <th className="py-3 px-3 text-right">Remaining Balance (kg)</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </>
                    )}

                    {activeTab === 'ANNEALING' && (
                      <>
                        <th className="py-3 px-3">Purchase ID / Ref</th>
                        <th className="py-3 px-3">Annealing Company</th>
                        <th className="py-3 px-3">Grade</th>
                        <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                        <th className="py-3 px-3 text-right">Weight Received (kg)</th>
                        <th className="py-3 px-3 text-right">Sent to Wire Draw (kg)</th>
                        <th className="py-3 px-3 text-right">Current Balance (kg)</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </>
                    )}

                    {activeTab === 'WIRE_DRAW' && (
                      <>
                        <th className="py-3 px-3">Purchase ID / Ref</th>
                        <th className="py-3 px-3">Wire Draw Company</th>
                        <th className="py-3 px-3">Grade</th>
                        <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                        <th className="py-3 px-3 text-center">Output Dia (mm) *</th>
                        <th className="py-3 px-3 text-right">Weight Received (kg)</th>
                        <th className="py-3 px-3 text-right">Sent to Factory (kg)</th>
                        <th className="py-3 px-3 text-right">Current Balance (kg)</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </>
                    )}

                    {activeTab === 'FACTORY' && (
                      <>
                        <th className="py-3 px-3">Purchase ID / Ref</th>
                        <th className="py-3 px-3">Supplier</th>
                        <th className="py-3 px-3">Grade</th>
                        <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                        <th className="py-3 px-3 text-center">Output Dia (mm)</th>
                        <th className="py-3 px-3 text-right">Total Received in Factory (kg)</th>
                        <th className="py-3 px-3 text-center">Received Date</th>
                      </>
                    )}

                    {activeTab === 'PENDING' && (
                      <>
                        <th className="py-3 px-3">Purchase ID / Ref</th>
                        <th className="py-3 px-3">Current Location</th>
                        <th className="py-3 px-3">Holding Company</th>
                        <th className="py-3 px-3">Grade</th>
                        <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                        <th className="py-3 px-3 text-right">Pending Quantity (kg)</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </>
                    )}

                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-slate-500 font-mono">
                        No material records found for this view matching the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => {
                      const p = row.purchase;

                      return (
                        <tr key={p.purchase_id} className="hover:bg-slate-800/50 transition-colors">

                          {/* TOTAL TAB */}
                          {activeTab === 'TOTAL' && (
                            <>
                              <td className="py-3 px-3 font-mono font-bold text-indigo-400">
                                <Link href={`/purchases/${p.purchase_id}`} className="hover:underline flex items-center gap-1">
                                  <span>{shortUuid(p.purchase_id)}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-200">{row.supplierName}</td>
                              <td className="py-3 px-3 font-mono text-slate-300">{p.invoice_number}</td>
                              <td className="py-3 px-3 font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                                  {p.grade}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-mono text-amber-300 font-semibold">{p.input_diameter.toFixed(2)}mm</td>
                              <td className="py-3 px-3 text-center font-mono text-cyan-400 font-bold">
                                {row.outputDia ? `${Number(row.outputDia).toFixed(2)}mm` : '-'}
                              </td>
                              <td className="py-3 px-3 text-right font-mono font-bold text-white">{formatWeight(p.purchased_weight)}</td>
                              <td className="py-3 px-3 text-center font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 border border-slate-700 text-slate-300">
                                  {row.currentLocation}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                  {p.status}
                                </span>
                              </td>
                            </>
                          )}

                          {/* SUPPLIER TAB */}
                          {activeTab === 'SUPPLIER' && (
                            <>
                              <td className="py-3 px-3 font-mono font-bold text-amber-400">
                                <Link href={`/purchases/${p.purchase_id}`} className="hover:underline flex items-center gap-1">
                                  <span>{shortUuid(p.purchase_id)}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-200">{row.supplierName}</td>
                              <td className="py-3 px-3 font-mono text-slate-300">{p.invoice_number}</td>
                              <td className="py-3 px-3 font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                                  {p.grade}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-mono text-amber-300 font-semibold">{p.input_diameter.toFixed(2)}mm</td>
                              <td className="py-3 px-3 text-right font-mono text-slate-300">{formatWeight(p.purchased_weight)}</td>
                              <td className="py-3 px-3 text-right font-mono text-slate-400">{formatWeight(row.totalSentFromSupplier)}</td>
                              <td className="py-3 px-3 text-right font-mono font-bold text-amber-400">{formatWeight(row.stock.supplier)}</td>
                              <td className="py-3 px-3 text-center font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                                  At Supplier
                                </span>
                              </td>
                            </>
                          )}

                          {/* ANNEALING TAB */}
                          {activeTab === 'ANNEALING' && (
                            <>
                              <td className="py-3 px-3 font-mono font-bold text-orange-400">
                                <Link href={`/purchases/${p.purchase_id}`} className="hover:underline flex items-center gap-1">
                                  <span>{shortUuid(p.purchase_id)}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-200">{row.annealingCompanyName}</td>
                              <td className="py-3 px-3 font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                                  {p.grade}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-mono text-orange-300 font-semibold">{p.input_diameter.toFixed(2)}mm</td>
                              <td className="py-3 px-3 text-right font-mono text-slate-300">{formatWeight(row.annealingReceived)}</td>
                              <td className="py-3 px-3 text-right font-mono text-slate-400">{formatWeight(row.annealingSentToWireDraw)}</td>
                              <td className="py-3 px-3 text-right font-mono font-bold text-orange-400">{formatWeight(row.stock.annealing)}</td>
                              <td className="py-3 px-3 text-center font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500/10 text-orange-300 border border-orange-500/30">
                                  In Annealing
                                </span>
                              </td>
                            </>
                          )}

                          {/* WIRE DRAW TAB */}
                          {activeTab === 'WIRE_DRAW' && (
                            <>
                              <td className="py-3 px-3 font-mono font-bold text-blue-400">
                                <Link href={`/purchases/${p.purchase_id}`} className="hover:underline flex items-center gap-1">
                                  <span>{shortUuid(p.purchase_id)}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-200">{row.wireDrawCompanyName}</td>
                              <td className="py-3 px-3 font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                                  {p.grade}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-mono text-slate-300">{p.input_diameter.toFixed(2)}mm</td>
                              <td className="py-3 px-3 text-center font-mono font-bold text-cyan-400">
                                {row.outputDia ? `${Number(row.outputDia).toFixed(2)}mm` : 'Mandatory'}
                              </td>
                              <td className="py-3 px-3 text-right font-mono text-slate-300">{formatWeight(row.wireDrawReceived)}</td>
                              <td className="py-3 px-3 text-right font-mono text-slate-400">{formatWeight(row.wireDrawSentToFactory)}</td>
                              <td className="py-3 px-3 text-right font-mono font-bold text-blue-400">{formatWeight(row.stock.wire_draw)}</td>
                              <td className="py-3 px-3 text-center font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/30">
                                  In Wire Draw
                                </span>
                              </td>
                            </>
                          )}

                          {/* FACTORY TAB */}
                          {activeTab === 'FACTORY' && (
                            <>
                              <td className="py-3 px-3 font-mono font-bold text-emerald-400">
                                <Link href={`/purchases/${p.purchase_id}`} className="hover:underline flex items-center gap-1">
                                  <span>{shortUuid(p.purchase_id)}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-200">{row.supplierName}</td>
                              <td className="py-3 px-3 font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                                  {p.grade}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-mono text-slate-300">{p.input_diameter.toFixed(2)}mm</td>
                              <td className="py-3 px-3 text-center font-mono font-bold text-emerald-400">
                                {row.outputDia ? `${Number(row.outputDia).toFixed(2)}mm` : '-'}
                              </td>
                              <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">{formatWeight(row.factoryReceived)}</td>
                              <td className="py-3 px-3 text-center font-mono text-slate-300 text-[11px]">
                                {row.lastFactoryDate ? formatDate(row.lastFactoryDate) : 'Delivered'}
                              </td>
                            </>
                          )}

                          {/* PENDING TAB */}
                          {activeTab === 'PENDING' && (
                            <>
                              <td className="py-3 px-3 font-mono font-bold text-purple-400">
                                <Link href={`/purchases/${p.purchase_id}`} className="hover:underline flex items-center gap-1">
                                  <span>{shortUuid(p.purchase_id)}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </td>
                              <td className="py-3 px-3 font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30">
                                  {row.currentLocation}
                                </span>
                              </td>
                              <td className="py-3 px-3 font-semibold text-slate-200">{row.currentCompany}</td>
                              <td className="py-3 px-3 font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                                  {p.grade}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-mono text-slate-300">{p.input_diameter.toFixed(2)}mm</td>
                              <td className="py-3 px-3 text-right font-mono font-bold text-purple-400">{formatWeight(row.pendingQty)}</td>
                              <td className="py-3 px-3 text-center font-mono">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                  Pending Delivery
                                </span>
                              </td>
                            </>
                          )}

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Dynamic Table Summary Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-800 pt-3 text-xs font-mono text-slate-400 gap-2">
              <div>
                Showing <strong className="text-white">{filteredRows.length}</strong> record{filteredRows.length !== 1 ? 's' : ''} for <strong className="text-indigo-400">{tabTitle(activeTab)}</strong>
              </div>
              <div className="flex items-center gap-3">
                <span>TOTAL VIEW WEIGHT:</span>
                <span className="text-sm font-black text-white bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
                  {formatWeight(activeTotalWeight)}
                </span>
              </div>
            </div>
          </div>

          {/* ─── RECENT MATERIAL MOVEMENTS DRAWER ─── */}
          {showRecentMovements && (
            <div className="animate-in fade-in zoom-in-95 duration-200">
              <RecentMovements movements={movements} />
            </div>
          )}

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
      />

    </div>
  );
}
