'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ArrowLeftRight, 
  ArrowRight, 
  Building2, 
  Calendar, 
  Scale, 
  TrendingDown,
  ExternalLink
} from 'lucide-react';
import { Movement } from '@/lib/types';
import { formatDate, formatWeight, shortUuid } from '@/lib/utils';

interface RecentMovementsProps {
  movements: Movement[];
  onOpenNewMovement?: () => void;
}

export const RecentMovements: React.FC<RecentMovementsProps> = ({
  movements,
  onOpenNewMovement,
}) => {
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
    <div className="erp-card rounded-2xl p-6 space-y-4">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-indigo-400" />
            RECENT MOVEMENT TRANSACTIONS
          </h3>
          <p className="text-xs text-slate-400">
            Immutable transaction ledger for coil dispatches & receipts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/movements"
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
          >
            <span>View Full Ledger</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {movements.length === 0 ? (
        <div className="py-8 text-center text-slate-500 text-xs">
          No movements recorded yet. Click "Log Movement" to dispatch material.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                <th className="py-3 px-3">Txn Date</th>
                <th className="py-3 px-3">Purchase ID / Invoice</th>
                <th className="py-3 px-3">From → To Location</th>
                <th className="py-3 px-3">Handling Company</th>
                <th className="py-3 px-3 text-right">Sent Weight</th>
                <th className="py-3 px-3 text-right">Received Weight</th>
                <th className="py-3 px-3 text-right">Process Loss</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {movements.slice(0, 5).map((m) => (
                <tr key={m.movement_id} className="hover:bg-slate-900/50 transition-colors">
                  
                  {/* Date */}
                  <td className="py-3 px-3 text-slate-300 whitespace-nowrap font-mono text-[11px]">
                    {formatDate(m.movement_date)}
                  </td>

                  {/* Purchase ID / Invoice */}
                  <td className="py-3 px-3">
                    <Link
                      href={`/purchases/${m.purchase_id}`}
                      className="group flex flex-col hover:underline"
                    >
                      <span className="font-mono font-bold text-indigo-400 group-hover:text-indigo-300">
                        {shortUuid(m.purchase_id)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {m.purchase?.invoice_number || 'N/A'} ({m.purchase?.grade})
                      </span>
                    </Link>
                  </td>

                  {/* From -> To */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getLocationBadge(m.from_location)}`}>
                        {m.from_location}
                      </span>
                      <ArrowRight className="h-3 w-3 text-slate-500 shrink-0" />
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getLocationBadge(m.to_location)}`}>
                        {m.to_location}
                      </span>
                    </div>
                  </td>

                  {/* Handling Company */}
                  <td className="py-3 px-3 text-slate-300 font-medium max-w-[180px] truncate">
                    {m.company?.company_name || 'N/A'}
                  </td>

                  {/* Sent Weight */}
                  <td className="py-3 px-3 text-right font-mono font-semibold text-white whitespace-nowrap">
                    {formatWeight(m.weight)}
                  </td>

                  {/* Received Weight */}
                  <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-400 whitespace-nowrap">
                    {formatWeight(m.received_weight || m.weight)}
                  </td>

                  {/* Loss */}
                  <td className="py-3 px-3 text-right font-mono text-slate-300 whitespace-nowrap">
                    {m.loss_weight > 0 ? (
                      <span className="text-rose-400 font-semibold flex items-center justify-end gap-1">
                        <TrendingDown className="h-3 w-3" />
                        {formatWeight(m.loss_weight)} ({m.loss_percent}%)
                      </span>
                    ) : (
                      <span className="text-slate-500">0 kg</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      {m.status}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
