'use client';

import React, { useState } from 'react';
import { 
  History, 
  Search, 
  User, 
  Calendar, 
  Tag, 
  FileCode2, 
  ArrowRight,
  XCircle,
  Database
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { formatDate, shortUuid } from '@/lib/utils';

export default function AuditLogsPage() {
  const { auditLogs } = useCoilStore();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [tableFilter, setTableFilter] = useState<string>('ALL');

  const filteredLogs = auditLogs.filter((log) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      log.log_id.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.actor.toLowerCase().includes(query) ||
      (log.record_id && log.record_id.toLowerCase().includes(query)) ||
      JSON.stringify(log.new_value || {}).toLowerCase().includes(query);

    const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;
    const matchesTable = tableFilter === 'ALL' || log.table_name === tableFilter;

    return matchesSearch && matchesAction && matchesTable;
  });

  const getActionBadge = (action: string) => {
    if (action.includes('CREATE')) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (action.includes('FACTORY_RECEIPT')) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    if (action.includes('DISPATCH')) return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    if (action.includes('RESET')) return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          
          {/* Title Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight flex items-center gap-2">
                <History className="h-6 w-6 text-indigo-400" />
                SYSTEM ACTIVITY & DATABASE AUDIT LOGS
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Complete tamper-proof audit trail of purchases, movements, weight changes, factory receipts, and loss calculations.
              </p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="erp-card rounded-2xl p-4 space-y-3 border border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search Action, User, Record ID, Values..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Actions</option>
                  <option value="CREATE_PURCHASE">CREATE_PURCHASE</option>
                  <option value="MOVEMENT_DISPATCH">MOVEMENT_DISPATCH</option>
                  <option value="FACTORY_RECEIPT">FACTORY_RECEIPT</option>
                  <option value="CREATE_COMPANY">CREATE_COMPANY</option>
                  <option value="RESET_DATABASE">RESET_DATABASE</option>
                </select>
              </div>

              <div>
                <select
                  value={tableFilter}
                  onChange={(e) => setTableFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Tables</option>
                  <option value="purchases">purchases</option>
                  <option value="movements">movements</option>
                  <option value="companies">companies</option>
                </select>
              </div>

            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="erp-card rounded-2xl p-6 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3">User / Actor</th>
                    <th className="py-3 px-3">Action</th>
                    <th className="py-3 px-3">Target Table</th>
                    <th className="py-3 px-3">Record ID</th>
                    <th className="py-3 px-3">New Recorded State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500 font-mono text-xs">
                        No audit logs recorded matching search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <tr key={log.log_id} className="hover:bg-slate-900/50 transition-colors">
                        
                        <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap text-[11px]">
                          {new Date(log.created_at).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </td>

                        <td className="py-3 px-3 font-mono font-bold text-slate-200 whitespace-nowrap">
                          {log.actor}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap font-mono">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getActionBadge(log.action)}`}>
                            {log.action}
                          </span>
                        </td>

                        <td className="py-3 px-3 font-mono text-indigo-400 font-semibold">
                          {log.table_name}
                        </td>

                        <td className="py-3 px-3 font-mono text-slate-400 text-[11px]">
                          {log.record_id ? shortUuid(log.record_id) : '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-slate-300 max-w-md">
                          <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 text-[10px] text-slate-300 font-mono overflow-x-auto">
                            {JSON.stringify(log.new_value || {})}
                          </div>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
