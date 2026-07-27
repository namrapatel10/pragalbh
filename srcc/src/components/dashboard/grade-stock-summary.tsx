'use client';

import React from 'react';
import { Tag, Layers } from 'lucide-react';
import { Movement, Purchase } from '@/lib/types';
import { calculatePurchaseStock, formatWeight } from '@/lib/utils';

interface GradeStockSummaryProps {
  purchases: Purchase[];
  movements: Movement[];
}

export const GradeStockSummary: React.FC<GradeStockSummaryProps> = ({
  purchases,
  movements,
}) => {
  // Group stock by grade
  const gradeMap: Record<string, { purchased: number; available: number; factory: number; count: number }> = {};

  purchases.forEach((p) => {
    const stock = calculatePurchaseStock(p, movements);
    if (!gradeMap[p.grade]) {
      gradeMap[p.grade] = { purchased: 0, available: 0, factory: 0, count: 0 };
    }
    gradeMap[p.grade].purchased += p.purchased_weight;
    gradeMap[p.grade].available += stock.available_stock;
    gradeMap[p.grade].factory += stock.factory;
    gradeMap[p.grade].count += 1;
  });

  const gradeList = Object.entries(gradeMap).map(([grade, data]) => ({
    grade,
    ...data,
  }));

  return (
    <div className="erp-card rounded-2xl p-5 border border-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white font-mono uppercase">
            GRADE-WISE STOCK SUMMARY
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          {gradeList.length} Steel Grades
        </span>
      </div>

      {gradeList.length === 0 ? (
        <div className="text-xs text-slate-500 font-mono py-4 text-center">No grade inventory data available</div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {gradeList.map((g) => (
            <div
              key={g.grade}
              className="flex items-center justify-between rounded-xl bg-slate-900/60 p-3 border border-slate-800 text-xs font-mono"
            >
              <div>
                <span className="font-bold text-indigo-400 text-sm">{g.grade}</span>
                <div className="text-[10px] text-slate-400 mt-0.5">{g.count} Batches Purchased</div>
              </div>
              
              <div className="flex items-center gap-4 text-right">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase">Available</span>
                  <div className="font-bold text-amber-400">{formatWeight(g.available)}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase">In Factory</span>
                  <div className="font-bold text-emerald-400">{formatWeight(g.factory)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
