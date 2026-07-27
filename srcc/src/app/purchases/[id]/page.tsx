'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  ArrowLeftRight, 
  ShoppingCart, 
  Warehouse, 
  Flame, 
  Building2, 
  Factory, 
  TrendingDown, 
  Calendar, 
  DollarSign, 
  Tag, 
  Layers,
  ArrowRight,
  ShieldAlert,
  CheckCircle2
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { MovementModal } from '@/components/purchases/movement-modal';
import { calculatePurchaseStock, formatCurrency, formatDate, formatWeight, shortUuid } from '@/lib/utils';

export default function PurchaseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const purchaseId = resolvedParams.id;

  const {
    companies,
    purchases,
    movements,
    addMovement,
    markPurchaseCompleted,
  } = useCoilStore();

  const [isMovementModalOpen, setIsMovementModalOpen] = useState<boolean>(false);

  const purchase = purchases.find((p) => p.purchase_id === purchaseId);
  const purchaseMovements = movements.filter((m) => m.purchase_id === purchaseId);
  const stock = purchase ? calculatePurchaseStock(purchase, movements) : null;

  if (!purchase || !stock) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
        <Navbar />
        <div className="flex flex-1 items-center justify-center p-8 text-center">
          <div className="space-y-4">
            <h2 className="text-xl font-mono text-rose-400 font-bold">Purchase Record Not Found</h2>
            <p className="text-xs text-slate-400">The requested purchase ID does not exist or was removed.</p>
            <Link
              href="/purchases"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Purchases</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getLocationBadge = (loc: string) => {
    switch (loc) {
      case 'Supplier':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'Annealing':
        return 'bg-orange-500/10 text-orange-300 border-orange-500/30';
      case 'Wire Draw':
        return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
      case 'Factory':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar onOpenNewMovement={() => setIsMovementModalOpen(true)} />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          
          {/* Back & Title Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/purchases"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-mono mb-2 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to All Purchases</span>
              </Link>
              <div className="flex items-center gap-3">
                <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                  PURCHASE REF: {shortUuid(purchase.purchase_id)}
                </h1>
                <span className="rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 text-xs font-mono font-bold">
                  {purchase.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Invoice: <strong className="text-white font-mono">{purchase.invoice_number}</strong> | Supplier: <strong className="text-slate-300">{purchase.supplier?.company_name}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {purchase.status === 'Completed' ? (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs font-bold text-emerald-400 font-mono">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Invoice Completed & Locked</span>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => markPurchaseCompleted(purchase.purchase_id)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 border border-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 transition-all font-mono"
                  >
                    <span>✅ Mark Invoice as Completed</span>
                  </button>
                  <button
                    onClick={() => setIsMovementModalOpen(true)}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all font-mono"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                    <span>Record New Movement</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Current Balance Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="erp-card rounded-2xl p-5 border border-amber-500/30 space-y-2 glow-supplier">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase">Supplier Balance</span>
                <Warehouse className="h-4 w-4 text-amber-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {formatWeight(stock.supplier)}
              </div>
              <p className="text-[11px] text-slate-400">Remaining raw coil at supplier</p>
            </div>

            <div className="erp-card rounded-2xl p-5 border border-orange-500/30 space-y-2 glow-annealing">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-orange-400 uppercase">Annealing Balance</span>
                <Flame className="h-4 w-4 text-orange-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {formatWeight(stock.annealing)}
              </div>
              <p className="text-[11px] text-slate-400">Stock at annealing processor</p>
            </div>

            <div className="erp-card rounded-2xl p-5 border border-blue-500/30 space-y-2 glow-wiredraw">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-blue-400 uppercase">Wire Draw Balance</span>
                <Building2 className="h-4 w-4 text-blue-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {formatWeight(stock.wire_draw)}
              </div>
              <p className="text-[11px] text-slate-400">Stock at wire drawing processor</p>
            </div>

            <div className="erp-card rounded-2xl p-5 border border-emerald-500/30 space-y-2 glow-factory">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase">Factory Stock</span>
                <Factory className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {formatWeight(stock.factory)}
              </div>
              <p className="text-[11px] text-slate-400">Total received into factory</p>
            </div>

          </div>

          {/* Master Purchase Info Panel & Loss Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Purchase Specifications */}
            <div className="erp-card rounded-2xl p-6 border border-slate-800 space-y-4 lg:col-span-2">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
                <ShoppingCart className="h-4 w-4 text-indigo-400" />
                PURCHASE SPECIFICATIONS & MASTER DATA
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase">Invoice Number</span>
                  <div className="font-bold text-white text-sm mt-0.5">{purchase.invoice_number}</div>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] uppercase">Steel Grade</span>
                  <div className="font-bold text-indigo-400 text-sm mt-0.5">{purchase.grade}</div>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] uppercase">Input Diameter</span>
                  <div className="font-bold text-slate-200 text-sm mt-0.5">{purchase.input_diameter} mm</div>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] uppercase">Purchased Weight</span>
                  <div className="font-bold text-white text-sm mt-0.5">{formatWeight(purchase.purchased_weight)}</div>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] uppercase">Invoice Cost</span>
                  <div className="font-bold text-emerald-400 text-sm mt-0.5">{formatCurrency(purchase.cost)}</div>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] uppercase">Annealing Path</span>
                  <div className="mt-0.5">
                    {purchase.annealing_required ? (
                      <span className="text-orange-400 font-bold bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded text-[10px]">
                        REQUIRED
                      </span>
                    ) : (
                      <span className="text-slate-400 bg-slate-800 px-2 py-0.5 rounded text-[10px]">
                        DIRECT BYPASS
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Final Loss Summary Panel */}
            <div className="erp-card rounded-2xl p-6 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
                <ShieldAlert className="h-4 w-4 text-rose-400" />
                FINAL LOSS CALCULATION
              </h3>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400 font-mono">Invoice Weight:</span>
                  <span className="text-sm font-bold text-slate-200 font-mono">
                    {formatWeight(purchase.purchased_weight)}
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400 font-mono">Received at Factory:</span>
                  <span className="text-sm font-bold text-emerald-400 font-mono">
                    {formatWeight(stock.factory)}
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-2 border-t border-slate-800">
                  <span className="text-xs text-slate-300 font-mono font-bold">Final Loss (KG):</span>
                  <span className="text-xl font-black text-rose-400 font-mono">
                    {purchase.status === 'Completed' ? formatWeight(stock.total_loss) : 'Pending Completion'}
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-300 font-mono font-bold">Final Loss (%):</span>
                  <span className="text-lg font-bold text-rose-300 font-mono">
                    {purchase.status === 'Completed' ? `${stock.loss_percent}%` : '0%'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-800">
                  Loss is calculated ONLY ONCE when invoice is marked Completed: <code className="text-rose-300">Supplier Weight − Factory Received</code>.
                </p>
              </div>
            </div>

          </div>

          {/* Movement Timeline & History Ledger */}
          <div className="erp-card rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                  <Layers className="h-4 w-4 text-indigo-400" />
                  MOVEMENT TIMELINE & AUDIT LOG
                </h3>
                <p className="text-xs text-slate-400">
                  Immutable step-by-step dispatch and receipt records for this purchase order
                </p>
              </div>
              <button
                onClick={() => setIsMovementModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs font-bold text-indigo-400 hover:bg-slate-800 hover:text-white transition-all font-mono"
              >
                <span>+ Add Leg</span>
              </button>
            </div>

            {purchaseMovements.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs font-mono space-y-2">
                <div>No movements logged for this purchase yet.</div>
                <button
                  onClick={() => setIsMovementModalOpen(true)}
                  className="text-indigo-400 font-bold hover:underline"
                >
                  Click here to record the first movement from Supplier
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {purchaseMovements.map((m, idx) => (
                  <div
                    key={m.movement_id}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 hover:border-slate-700 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold font-mono">
                          {idx + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getLocationBadge(m.from_location)}`}>
                            {m.from_location}
                          </span>
                          <ArrowRight className="h-3 w-3 text-slate-500 shrink-0" />
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getLocationBadge(m.to_location)}`}>
                            {m.to_location}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-mono">
                        <span className="text-slate-400">{formatDate(m.movement_date)}</span>
                        <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                          {m.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                      <div>
                        <span className="text-slate-500 text-[10px]">Handling Company</span>
                        <div className="font-bold text-slate-200 truncate">{m.company?.company_name || 'N/A'}</div>
                      </div>

                      <div>
                        <span className="text-slate-500 text-[10px]">Dispatched Weight</span>
                        <div className="font-bold text-white">{formatWeight(m.weight)}</div>
                      </div>

                      <div>
                        <span className="text-slate-500 text-[10px]">Received Weight</span>
                        <div className="font-bold text-emerald-400">{formatWeight(m.received_weight || m.weight)}</div>
                      </div>

                      <div>
                        <span className="text-slate-500 text-[10px]">Recorded Loss</span>
                        <div className="font-bold text-slate-300">
                          {m.loss_weight > 0 ? (
                            <span className="text-rose-400 flex items-center gap-1">
                              <TrendingDown className="h-3 w-3" />
                              {formatWeight(m.loss_weight)} ({m.loss_percent}%)
                            </span>
                          ) : (
                            <span className="text-slate-500">0 kg</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {m.remarks && (
                      <div className="text-[11px] text-slate-400 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                        <strong className="text-slate-300">Remarks:</strong> {m.remarks}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </main>
      </div>

      <MovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        purchases={purchases}
        companies={companies}
        movements={movements}
        onSave={addMovement}
        defaultPurchaseId={purchase.purchase_id}
      />

    </div>
  );
}
