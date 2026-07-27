'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Building2, 
  PackageCheck, 
  Warehouse, 
  Flame, 
  Factory, 
  ExternalLink,
  ChevronRight,
  Layers
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { calculatePurchaseStock, formatWeight } from '@/lib/utils';

export default function SuppliersPage() {
  const { companies, purchases, movements } = useCoilStore();

  const supplierCompanies = companies.filter((c) => c.company_type === 'Supplier');

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight flex items-center gap-2">
                <Building2 className="h-6 w-6 text-indigo-400" />
                SUPPLIER INVENTORY DASHBOARD
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Select a supplier to view complete raw coil stock breakdown grouped by Grade and Diameter (MM).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {supplierCompanies.map((supplier) => {
              const supplierPurchases = purchases.filter((p) => p.supplier_id === supplier.company_id);

              let totalPurchased = 0;
              let supplierStock = 0;
              let annealingStock = 0;
              let wireDrawStock = 0;
              let factoryStock = 0;
              let pendingStock = 0;

              supplierPurchases.forEach((p) => {
                totalPurchased += p.purchased_weight;
                const stock = calculatePurchaseStock(p, movements);
                supplierStock += stock.supplier;
                annealingStock += stock.annealing;
                wireDrawStock += stock.wire_draw;
                factoryStock += stock.factory;
                pendingStock += stock.pending_stock;
              });

              return (
                <div
                  key={supplier.company_id}
                  className="erp-card erp-card-hover rounded-2xl p-6 border border-slate-800 space-y-5 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold font-mono border bg-amber-500/10 text-amber-300 border-amber-500/30">
                        SUPPLIER PARTNER
                      </span>
                      <h2 className="text-lg font-black text-white font-mono mt-1.5">
                        {supplier.company_name}
                      </h2>
                      <p className="text-xs text-slate-400">
                        Contact: {supplier.contact_person || 'N/A'} | Phone: {supplier.phone || 'N/A'}
                      </p>
                    </div>

                    <Link
                      href={`/suppliers/${supplier.company_id}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/30"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase">Purchased</span>
                      <div className="font-bold text-white text-sm mt-0.5">{formatWeight(totalPurchased)}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/60 border border-amber-500/30">
                      <span className="text-[10px] text-amber-400 uppercase">At Supplier</span>
                      <div className="font-bold text-amber-400 text-sm mt-0.5">{formatWeight(supplierStock)}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/60 border border-orange-500/30">
                      <span className="text-[10px] text-orange-400 uppercase">In Annealing</span>
                      <div className="font-bold text-orange-400 text-sm mt-0.5">{formatWeight(annealingStock)}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/60 border border-blue-500/30">
                      <span className="text-[10px] text-blue-400 uppercase">In Wire Draw</span>
                      <div className="font-bold text-blue-400 text-sm mt-0.5">{formatWeight(wireDrawStock)}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/60 border border-emerald-500/30">
                      <span className="text-[10px] text-emerald-400 uppercase">In Factory</span>
                      <div className="font-bold text-emerald-400 text-sm mt-0.5">{formatWeight(factoryStock)}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase">Pending</span>
                      <div className="font-bold text-slate-200 text-sm mt-0.5">{formatWeight(pendingStock)}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs font-mono">
                    <span className="text-slate-400">{supplierPurchases.length} Purchase Invoices</span>
                    <Link
                      href={`/suppliers/${supplier.company_id}`}
                      className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 hover:underline"
                    >
                      <span>View Grade & MM Stock Breakdown</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>

                </div>
              );
            })}
          </div>

        </main>
      </div>
    </div>
  );
}
