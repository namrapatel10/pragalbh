'use client';

import React from 'react';
import Link from 'next/link';
import { Zap, ExternalLink } from 'lucide-react';
import { Company, Movement, Purchase } from '@/lib/types';
import { formatWeight, shortUuid } from '@/lib/utils';

interface WireDrawStockTileProps {
  purchases: Purchase[];
  movements: Movement[];
  companies: Company[];
}

export const WireDrawStockTile: React.FC<WireDrawStockTileProps> = ({
  purchases,
  movements,
  companies,
}) => {
  const items: Array<{
    company_name: string;
    purchase_id: string;
    invoice_number: string;
    grade: string;
    input_diameter: number;
    output_diameter: number | null;
    total_received: number; // Received from Annealing or Supplier
    sent_to_factory: number;
    current_balance: number;
    status: string;
  }> = [];

  purchases.forEach((p) => {
    // Total weight received at Wire Draw for this purchase (from Annealing or Supplier)
    const recMovements = movements.filter(
      (m) => m.purchase_id === p.purchase_id && m.to_location === 'Wire Draw'
    );

    if (recMovements.length === 0) return;

    const totalReceived = recMovements.reduce((sum, m) => sum + (m.weight || 0), 0);

    // Total weight sent from Wire Draw to Factory
    const sentMovements = movements.filter(
      (m) => m.purchase_id === p.purchase_id && m.from_location === 'Wire Draw'
    );
    const totalSent = sentMovements.reduce((sum, m) => sum + (m.weight || 0), 0);

    const balance = Math.max(0, totalReceived - totalSent);

    // Latest movement details for output diameter & company
    const latestRec = recMovements[recMovements.length - 1];
    const company = companies.find((c) => c.company_id === latestRec?.company_id);
    const companyName = company?.company_name || 'Wire Draw Processor';

    // Output diameter can come from movement or purchase definition
    const outputDia = latestRec?.output_diameter || p.output_diameter || null;

    const status =
      balance === 0
        ? 'Completed'
        : totalSent > 0
        ? 'In Process / Drawing'
        : 'Pending / In Processing';

    items.push({
      company_name: companyName,
      purchase_id: p.purchase_id,
      invoice_number: p.invoice_number,
      grade: p.grade,
      input_diameter: p.input_diameter,
      output_diameter: outputDia,
      total_received: totalReceived,
      sent_to_factory: totalSent,
      current_balance: balance,
      status: status,
    });
  });

  const totalWireDrawStock = items.reduce((sum, item) => sum + item.current_balance, 0);

  return (
    <div className="erp-card rounded-2xl p-5 border border-blue-500/20 bg-slate-900/80 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-tight">
              Tile 3 – Wire Draw Stock
            </h3>
            <p className="text-[11px] text-slate-400">Material currently lying at Wire Draw processing plants</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20">
          {formatWeight(totalWireDrawStock)}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider">
              <th className="py-2.5 px-3">Wire Draw Company</th>
              <th className="py-2.5 px-3">Purchase ID / Invoice</th>
              <th className="py-2.5 px-3">Grade</th>
              <th className="py-2.5 px-3 text-center">Input Dia (mm)</th>
              <th className="py-2.5 px-3 text-center">Output Dia (mm) *</th>
              <th className="py-2.5 px-3 text-right">Total Rec'd (kg)</th>
              <th className="py-2.5 px-3 text-right">Sent to Factory (kg)</th>
              <th className="py-2.5 px-3 text-right">Current Balance (kg)</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {items.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-4 text-center text-slate-500 font-mono">
                  No material currently in Wire Draw stage.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.purchase_id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-200">{item.company_name}</td>
                  <td className="py-2.5 px-3 font-mono">
                    <Link
                      href={`/purchases/${item.purchase_id}`}
                      className="font-bold text-blue-400 hover:underline flex items-center gap-1"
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
                  <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-300">
                    {item.input_diameter.toFixed(2)}mm
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-cyan-400">
                    {item.output_diameter ? `${item.output_diameter.toFixed(2)}mm` : 'Mandatory'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-300">
                    {formatWeight(item.total_received)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-400">
                    {formatWeight(item.sent_to_factory)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-400">
                    {formatWeight(item.current_balance)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        item.current_balance > 0
                          ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Summary Bar */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-mono">
        <span className="text-slate-400">TOTAL WIRE DRAW STOCK AVAILABLE</span>
        <span className="text-sm font-black text-blue-400">{formatWeight(totalWireDrawStock)}</span>
      </div>
    </div>
  );
};
