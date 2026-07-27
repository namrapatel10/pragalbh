'use client';

import React from 'react';
import Link from 'next/link';
import { Factory, ExternalLink } from 'lucide-react';
import { Company, Movement, Purchase } from '@/lib/types';
import { formatWeight, shortUuid } from '@/lib/utils';

interface FactoryStockTileProps {
  purchases: Purchase[];
  movements: Movement[];
  companies: Company[];
}

export const FactoryStockTile: React.FC<FactoryStockTileProps> = ({
  purchases,
  movements,
  companies,
}) => {
  const items: Array<{
    purchase_id: string;
    invoice_number: string;
    supplier_name: string;
    grade: string;
    input_diameter: number;
    output_diameter: number | null;
    total_received_in_factory: number;
    current_factory_stock: number;
  }> = [];

  purchases.forEach((p) => {
    const supplier = companies.find((c) => c.company_id === p.supplier_id);
    const supplierName = supplier?.company_name || 'Supplier';

    // Movements delivered to Factory for this purchase
    const factoryMovements = movements.filter(
      (m) => m.purchase_id === p.purchase_id && m.to_location === 'Factory'
    );

    const totalReceivedInFactory = factoryMovements.reduce(
      (sum, m) => sum + (m.weight || 0),
      0
    );

    // Latest output diameter recorded from wire draw or purchase
    const lastWireDraw = movements
      .filter((m) => m.purchase_id === p.purchase_id && m.output_diameter)
      .pop();
    const outputDia = lastWireDraw?.output_diameter || p.output_diameter || null;

    if (totalReceivedInFactory > 0) {
      items.push({
        purchase_id: p.purchase_id,
        invoice_number: p.invoice_number,
        supplier_name: supplierName,
        grade: p.grade,
        input_diameter: p.input_diameter,
        output_diameter: outputDia,
        total_received_in_factory: totalReceivedInFactory,
        current_factory_stock: totalReceivedInFactory,
      });
    }
  });

  const totalFactoryStock = items.reduce((sum, item) => sum + item.current_factory_stock, 0);

  return (
    <div className="erp-card rounded-2xl p-5 border border-emerald-500/20 bg-slate-900/80 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Factory className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-tight">
              Tile 4 – Factory Stock
            </h3>
            <p className="text-[11px] text-slate-400">Finished & drawn coil material delivered directly into the factory</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {formatWeight(totalFactoryStock)}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider">
              <th className="py-2.5 px-3">Purchase ID / Invoice</th>
              <th className="py-2.5 px-3">Supplier</th>
              <th className="py-2.5 px-3">Grade</th>
              <th className="py-2.5 px-3 text-center">Input Dia (mm)</th>
              <th className="py-2.5 px-3 text-center">Output Dia (mm)</th>
              <th className="py-2.5 px-3 text-right">Total Rec'd in Factory (kg)</th>
              <th className="py-2.5 px-3 text-right">Current Factory Stock (kg)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-4 text-center text-slate-500 font-mono">
                  No stock has been received at the factory yet.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.purchase_id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 font-mono">
                    <Link
                      href={`/purchases/${item.purchase_id}`}
                      className="font-bold text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <span>{shortUuid(item.purchase_id)}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    <div className="text-[10px] text-slate-400">{item.invoice_number}</div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-200">{item.supplier_name}</td>
                  <td className="py-2.5 px-3 font-mono">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700 text-slate-300">
                      {item.grade}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-medium text-slate-300">
                    {item.input_diameter.toFixed(2)}mm
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">
                    {item.output_diameter ? `${item.output_diameter.toFixed(2)}mm` : '-'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-300">
                    {formatWeight(item.total_received_in_factory)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">
                    {formatWeight(item.current_factory_stock)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Summary Bar */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-mono">
        <span className="text-slate-400">TOTAL FACTORY RECEIVED STOCK</span>
        <span className="text-sm font-black text-emerald-400">{formatWeight(totalFactoryStock)}</span>
      </div>
    </div>
  );
};
