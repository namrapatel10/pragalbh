'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Building2, 
  Tag, 
  Layers, 
  Warehouse, 
  Flame, 
  Factory, 
  PackageCheck,
  ExternalLink
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { calculatePurchaseStock, formatWeight, shortUuid } from '@/lib/utils';

export default function SupplierDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const supplierId = resolvedParams.id;

  const { companies, purchases, movements } = useCoilStore();

  const supplier = companies.find((c) => c.company_id === supplierId);
  const supplierPurchases = purchases.filter((p) => p.supplier_id === supplierId);

  if (!supplier) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
        <Navbar />
        <div className="flex flex-1 items-center justify-center p-8 text-center">
          <div className="space-y-4">
            <h2 className="text-xl font-mono text-rose-400 font-bold">Supplier Not Found</h2>
            <Link
              href="/suppliers"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Suppliers</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculate overall totals for this supplier
  let totalPurchased = 0;
  let totalSupplierStock = 0;
  let totalAnnealingStock = 0;
  let totalWireDrawStock = 0;
  let totalFactoryStock = 0;
  let totalPendingStock = 0;
  let totalAvailableStock = 0;

  // Group by Grade and Diameter (MM)
  // Key format: "GRADE|DIA"
  const groupMap: Record<string, {
    grade: string;
    inputDiameter: number;
    purchasedWeight: number;
    supplierStock: number;
    annealingStock: number;
    wireDrawStock: number;
    factoryStock: number;
    pendingStock: number;
    availableStock: number;
    invoices: string[];
  }> = {};

  supplierPurchases.forEach((p) => {
    const stock = calculatePurchaseStock(p, movements);

    totalPurchased += p.purchased_weight;
    totalSupplierStock += stock.supplier;
    totalAnnealingStock += stock.annealing;
    totalWireDrawStock += stock.wire_draw;
    totalFactoryStock += stock.factory;
    totalPendingStock += stock.pending_stock;
    totalAvailableStock += stock.available_stock;

    const key = `${p.grade}|${p.input_diameter}`;
    if (!groupMap[key]) {
      groupMap[key] = {
        grade: p.grade,
        inputDiameter: p.input_diameter,
        purchasedWeight: 0,
        supplierStock: 0,
        annealingStock: 0,
        wireDrawStock: 0,
        factoryStock: 0,
        pendingStock: 0,
        availableStock: 0,
        invoices: [],
      };
    }

    groupMap[key].purchasedWeight += p.purchased_weight;
    groupMap[key].supplierStock += stock.supplier;
    groupMap[key].annealingStock += stock.annealing;
    groupMap[key].wireDrawStock += stock.wire_draw;
    groupMap[key].factoryStock += stock.factory;
    groupMap[key].pendingStock += stock.pending_stock;
    groupMap[key].availableStock += stock.available_stock;
    groupMap[key].invoices.push(p.invoice_number);
  });

  const groupList = Object.values(groupMap);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          
          {/* Back & Title Header */}
          <div>
            <Link
              href="/suppliers"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-mono mb-2 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Suppliers Overview</span>
            </Link>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-indigo-400" />
                  {supplier.company_name}
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Stock position grouped by Steel Grade and Wire Rod Diameter (MM).
                </p>
              </div>
            </div>
          </div>

          {/* Supplier Overall Stock Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono">
            <div className="erp-card rounded-xl p-4 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Purchased</span>
              <div className="text-lg font-bold text-white">{formatWeight(totalPurchased)}</div>
            </div>

            <div className="erp-card rounded-xl p-4 border border-amber-500/30 space-y-1 glow-supplier">
              <span className="text-[10px] text-amber-400 uppercase font-semibold">Supplier Stock</span>
              <div className="text-lg font-bold text-amber-400">{formatWeight(totalSupplierStock)}</div>
            </div>

            <div className="erp-card rounded-xl p-4 border border-orange-500/30 space-y-1 glow-annealing">
              <span className="text-[10px] text-orange-400 uppercase font-semibold">In Annealing</span>
              <div className="text-lg font-bold text-orange-400">{formatWeight(totalAnnealingStock)}</div>
            </div>

            <div className="erp-card rounded-xl p-4 border border-blue-500/30 space-y-1 glow-wiredraw">
              <span className="text-[10px] text-blue-400 uppercase font-semibold">In Wire Draw</span>
              <div className="text-lg font-bold text-blue-400">{formatWeight(totalWireDrawStock)}</div>
            </div>

            <div className="erp-card rounded-xl p-4 border border-emerald-500/30 space-y-1 glow-factory">
              <span className="text-[10px] text-emerald-400 uppercase font-semibold">In Factory</span>
              <div className="text-lg font-bold text-emerald-400">{formatWeight(totalFactoryStock)}</div>
            </div>

            <div className="erp-card rounded-xl p-4 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Pending Delivery</span>
              <div className="text-lg font-bold text-slate-200">{formatWeight(totalPendingStock)}</div>
            </div>
          </div>

          {/* Grouped Stock Table (Grade & Diameter MM) */}
          <div className="erp-card rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                <Tag className="h-4 w-4 text-indigo-400" />
                STOCK GROUPED BY GRADE & DIAMETER (MM)
              </h3>
              <span className="text-xs font-mono text-slate-400">{groupList.length} Unique Specification Groups</span>
            </div>

            {groupList.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs font-mono">
                No purchase stock records found for this supplier.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse font-sans">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                      <th className="py-3 px-3">Steel Grade</th>
                      <th className="py-3 px-3">Input Dia (MM)</th>
                      <th className="py-3 px-3 text-right">Total Purchased</th>
                      <th className="py-3 px-3 text-right">Available Stock</th>
                      <th className="py-3 px-3 text-right">At Supplier</th>
                      <th className="py-3 px-3 text-right">In Annealing</th>
                      <th className="py-3 px-3 text-right">In Wire Draw</th>
                      <th className="py-3 px-3 text-right">In Factory</th>
                      <th className="py-3 px-3 text-right">Pending Delivery</th>
                      <th className="py-3 px-3">Associated Invoices</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans">
                    {groupList.map((g, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                        
                        <td className="py-3 px-3 font-mono font-bold text-indigo-400 whitespace-nowrap text-sm">
                          {g.grade}
                        </td>

                        <td className="py-3 px-3 font-mono font-bold text-white whitespace-nowrap text-sm">
                          {g.inputDiameter.toFixed(2)} mm
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-white whitespace-nowrap">
                          {formatWeight(g.purchasedWeight)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-cyan-400 whitespace-nowrap">
                          {formatWeight(g.availableStock)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono text-amber-400 whitespace-nowrap">
                          {formatWeight(g.supplierStock)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono text-orange-400 whitespace-nowrap">
                          {formatWeight(g.annealingStock)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono text-blue-400 whitespace-nowrap">
                          {formatWeight(g.wireDrawStock)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                          {formatWeight(g.factoryStock)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono text-slate-300 whitespace-nowrap">
                          {formatWeight(g.pendingStock)}
                        </td>

                        <td className="py-3 px-3 font-mono text-slate-400 text-[11px] max-w-[200px] truncate">
                          {g.invoices.join(', ')}
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
