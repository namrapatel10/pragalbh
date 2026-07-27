'use client';

import React from 'react';
import Link from 'next/link';
import { Building2, ExternalLink, Package } from 'lucide-react';
import { Company, Movement, Purchase } from '@/lib/types';
import { formatWeight, shortUuid } from '@/lib/utils';

interface SupplierStockTileProps {
  purchases: Purchase[];
  movements: Movement[];
  companies: Company[];
}

export const SupplierStockTile: React.FC<SupplierStockTileProps> = ({
  purchases,
  movements,
  companies,
}) => {
  // Calculate stock at each supplier for each purchase
  const items = purchases.map((p) => {
    const supplier = companies.find((c) => c.company_id === p.supplier_id);
    const supplierName = supplier?.company_name || 'Unknown Supplier';

    // Total weight sent away from Supplier for this purchase
    const totalSent = movements
      .filter((m) => m.purchase_id === p.purchase_id && m.from_location === 'Supplier')
      .reduce((sum, m) => sum + (m.weight || 0), 0);

    const remainingWeight = Math.max(0, p.purchased_weight - totalSent);

    return {
      purchase_id: p.purchase_id,
      invoice_number: p.invoice_number,
      supplier_name: supplierName,
      grade: p.grade,
      input_diameter: p.input_diameter,
      purchased_weight: p.purchased_weight,
      total_sent: totalSent,
      remaining_weight: remainingWeight,
    };
  });

  const totalRemainingSupplierStock = items.reduce((sum, item) => sum + item.remaining_weight, 0);

  return (
    <div className="erp-card rounded-2xl p-5 border border-amber-500/20 bg-slate-900/80 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-tight">
              Tile 1 – Supplier Stock
            </h3>
            <p className="text-[11px] text-slate-400">Live raw wire rod stock lying at suppliers</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
          {formatWeight(totalRemainingSupplierStock)}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider">
              <th className="py-2.5 px-3">Supplier Name</th>
              <th className="py-2.5 px-3">Purchase ID / Invoice</th>
              <th className="py-2.5 px-3">Grade</th>
              <th className="py-2.5 px-3 text-center">Input Dia (mm)</th>
              <th className="py-2.5 px-3 text-right">Purchased Wt (kg)</th>
              <th className="py-2.5 px-3 text-right">Total Sent (kg)</th>
              <th className="py-2.5 px-3 text-right">Remaining Wt (kg)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {items.map((item) => (
              <tr key={item.purchase_id} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 px-3 font-semibold text-slate-200">{item.supplier_name}</td>
                <td className="py-2.5 px-3 font-mono">
                  <Link
                    href={`/purchases/${item.purchase_id}`}
                    className="font-bold text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <span>{shortUuid(item.purchase_id)}</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <div className="text-[10px] text-slate-400">{item.invoice_number}</div>
                </td>
                <td className="py-2.5 px-3 font-mono">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700 text-slate-300">
                    {item.grade}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center font-mono font-semibold text-amber-300">
                  {item.input_diameter.toFixed(2)}mm
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-300">
                  {formatWeight(item.purchased_weight)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-400">
                  {formatWeight(item.total_sent)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-400">
                  {formatWeight(item.remaining_weight)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Summary Bar */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-mono">
        <span className="text-slate-400">TOTAL REMAINING SUPPLIER STOCK</span>
        <span className="text-sm font-black text-amber-400">{formatWeight(totalRemainingSupplierStock)}</span>
      </div>
    </div>
  );
};
