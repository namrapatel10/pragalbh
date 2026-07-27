'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { Movement, Purchase } from '@/lib/types';
import { calculatePurchaseStock, formatWeight } from '@/lib/utils';

interface DiameterStockSummaryProps {
  purchases: Purchase[];
  movements: Movement[];
}

export const DiameterStockSummary: React.FC<DiameterStockSummaryProps> = ({
  purchases,
  movements,
}) => {
  // Group stock by Input Diameter
  const diaMap: Record<number, { purchased: number; available: number; factory: number; count: number }> = {};

  purchases.forEach((p) => {
    const stock = calculatePurchaseStock(p, movements);
    const dia = p.input_diameter;
    if (!diaMap[dia]) {
      diaMap[dia] = { purchased: 0, available: 0, factory: 0, count: 0 };
    }
    diaMap[dia].purchased += p.purchased_weight;
    diaMap[dia].available += stock.available_stock;
    diaMap[dia].factory += stock.factory;
    diaMap[dia].count += 1;
  });

  const diaList = Object.entries(diaMap)
    .map(([dia, data]) => ({
      dia: parseFloat(dia),
      ...data,
    }))
    .sort((a, b) => a.dia - b.dia);

  return (
    <div className="erp-card rounded-2xl p-5 border border-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-blue-400" />
          <h3 className="text-sm font-bold text-white font-mono uppercase">
            DIAMETER-WISE STOCK SUMMARY
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          {diaList.length} Diameters (MM)
        </span>
      </div>

      {diaList.length === 0 ? (
        <div className="text-xs text-slate-500 font-mono py-4 text-center">No diameter inventory data available</div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {diaList.map((d) => (
            <div
              key={d.dia}
              className="flex items-center justify-between rounded-xl bg-slate-900/60 p-3 border border-slate-800 text-xs font-mono"
            >
              <div>
                <span className="font-bold text-blue-400 text-sm">{d.dia.toFixed(2)} mm</span>
                <div className="text-[10px] text-slate-400 mt-0.5">{d.count} Batches</div>
              </div>
              
              <div className="flex items-center gap-4 text-right">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase">Available</span>
                  <div className="font-bold text-cyan-400">{formatWeight(d.available)}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase">In Factory</span>
                  <div className="font-bold text-emerald-400">{formatWeight(d.factory)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
