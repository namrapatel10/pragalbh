'use client';

import React from 'react';
import { ArrowRight, Building2, Flame, Factory, Warehouse, ShieldAlert } from 'lucide-react';
import { formatWeight } from '@/lib/utils';
import { DashboardMetrics } from '@/lib/types';

interface StockPipelineProps {
  metrics: DashboardMetrics;
}

export const StockPipeline: React.FC<StockPipelineProps> = ({ metrics }) => {
  const total = metrics.totalPurchased || 1; // Prevent div by zero

  const supplierPct = Math.round((metrics.supplierStock / total) * 100);
  const annealingPct = Math.round((metrics.annealingStock / total) * 100);
  const wireDrawPct = Math.round((metrics.wireDrawStock / total) * 100);
  const factoryPct = Math.round((metrics.factoryStock / total) * 100);
  const lossPct = Math.round((metrics.totalLossWeight / total) * 100);

  const stages = [
    {
      name: 'Supplier',
      location: 'Supplier Location',
      weight: metrics.supplierStock,
      pct: supplierPct,
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      icon: Warehouse,
      desc: 'Raw wire rod awaiting dispatch',
    },
    {
      name: 'Annealing',
      location: 'Heat Treatment',
      weight: metrics.annealingStock,
      pct: annealingPct,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
      icon: Flame,
      desc: 'Thermal processing / Softening',
    },
    {
      name: 'Wire Draw',
      location: 'Drawing Processor',
      weight: metrics.wireDrawStock,
      pct: wireDrawPct,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
      icon: Building2,
      desc: 'Mandatory diameter reduction',
    },
    {
      name: 'Factory',
      location: 'Main Warehouse',
      weight: metrics.factoryStock,
      pct: factoryPct,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      icon: Factory,
      desc: 'Ready for production stock',
    },
  ];

  return (
    <div className="erp-card rounded-2xl p-6 space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
            MATERIAL PIPELINE & LIVE LOCATION DISTRIBUTION
          </h3>
          <p className="text-xs text-slate-400">
            Real-time breakdown of {formatWeight(metrics.totalPurchased)} total purchased raw material across production stages
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Total Scrap/Loss:</span>
          <span className="rounded bg-rose-500/10 px-2 py-0.5 font-bold text-rose-400 border border-rose-500/20 flex items-center gap-1">
            <ShieldAlert className="h-3 w-3" />
            {formatWeight(metrics.totalLossWeight)} ({metrics.averageLossPercent}%)
          </span>
        </div>
      </div>

      {/* Visual Segmented Progress Bar */}
      <div className="space-y-2">
        <div className="h-4 w-full overflow-hidden rounded-full bg-slate-900 flex p-0.5 border border-slate-800">
          <div
            style={{ width: `${supplierPct}%` }}
            className="h-full rounded-l-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-500 title='Supplier'"
          />
          <div
            style={{ width: `${annealingPct}%` }}
            className="h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-500"
          />
          <div
            style={{ width: `${wireDrawPct}%` }}
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
          />
          <div
            style={{ width: `${factoryPct}%` }}
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-500"
          />
          <div
            style={{ width: `${lossPct}%` }}
            className="h-full rounded-r-full bg-rose-500/60 transition-all duration-500"
          />
        </div>
      </div>

      {/* Pipeline Stage Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.name}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 relative group hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${stage.bgColor}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-mono font-bold text-slate-400">
                  {stage.pct}%
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                    {stage.name}
                  </span>
                </div>
                <div className="text-xl font-extrabold text-white font-mono mt-0.5">
                  {formatWeight(stage.weight)}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-tight">
                {stage.desc}
              </p>

              {idx < stages.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-slate-400 shadow-md">
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
