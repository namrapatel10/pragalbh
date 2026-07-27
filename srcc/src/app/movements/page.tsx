'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeftRight, 
  ArrowRight, 
  Search, 
  ExternalLink, 
  Zap,
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { MovementModal } from '@/components/purchases/movement-modal';
import { formatDate, formatWeight, shortUuid } from '@/lib/utils';

export default function MovementsPage() {
  const {
    companies,
    purchases,
    movements,
    addMovement,
  } = useCoilStore();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fromFilter, setFromFilter] = useState<string>('ALL');
  const [toFilter, setToFilter] = useState<string>('ALL');
  const [companyFilter, setCompanyFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [isMovementModalOpen, setIsMovementModalOpen] = useState<boolean>(false);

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
      case 'Received':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'In Process':
      case 'In Processing':
        return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
      case 'Pending':
      case 'Dispatched':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const filteredMovements = movements.filter((m) => {
    const query = searchQuery.toLowerCase().trim();
    const invoice = m.purchase?.invoice_number.toLowerCase() || '';
    const grade = m.purchase?.grade.toLowerCase() || '';
    const companyName = m.company?.company_name.toLowerCase() || '';
    const pid = m.purchase_id.toLowerCase();

    const matchesSearch =
      !query ||
      pid.includes(query) ||
      invoice.includes(query) ||
      grade.includes(query) ||
      companyName.includes(query);

    const matchesFrom = fromFilter === 'ALL' || m.from_location === fromFilter;
    const matchesTo = toFilter === 'ALL' || m.to_location === toFilter;
    const matchesCompany = companyFilter === 'ALL' || m.company_id === companyFilter;
    const matchesStatus = statusFilter === 'ALL' || m.status === statusFilter;

    return matchesSearch && matchesFrom && matchesTo && matchesCompany && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar onOpenNewMovement={() => setIsMovementModalOpen(true)} />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight flex items-center gap-2">
                <Zap className="h-6 w-6 text-blue-400" />
                WIRE DRAW MOVEMENT LEDGER
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Fast, simple, and error-free tracking of coil movements, wire drawing diameters, and batch statuses.
              </p>
            </div>

            <button
              onClick={() => setIsMovementModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all font-mono"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span>Record New Movement</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="erp-card rounded-2xl p-4 space-y-3 border border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              
              <div className="relative col-span-1 sm:col-span-2 lg:col-span-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search Purchase ID, Invoice, Grade..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <select
                  value={fromFilter}
                  onChange={(e) => setFromFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">From Location (All)</option>
                  <option value="Supplier">Supplier</option>
                  <option value="Annealing">Annealing</option>
                  <option value="Wire Draw">Wire Draw</option>
                </select>
              </div>

              <div>
                <select
                  value={toFilter}
                  onChange={(e) => setToFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">To Location (All)</option>
                  <option value="Annealing">Annealing</option>
                  <option value="Wire Draw">Wire Draw</option>
                  <option value="Factory">Factory</option>
                </select>
              </div>

              <div>
                <select
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Companies</option>
                  {companies.map((c) => (
                    <option key={c.company_id} value={c.company_id}>
                      {c.company_name} ({c.company_type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Process">In Process</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

            </div>
          </div>

          {/* Wire Draw Movement Ledger Table */}
          <div className="erp-card rounded-2xl p-6 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider">
                    <th className="py-3 px-3">Purchase ID / Ref</th>
                    <th className="py-3 px-3">Handling / Wire Draw Company</th>
                    <th className="py-3 px-3">Sent Date</th>
                    <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                    <th className="py-3 px-3 text-center">Output Dia (mm)</th>
                    <th className="py-3 px-3 text-right">Weight Sent (KG)</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filteredMovements.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-slate-500 font-mono">
                        No movement records found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredMovements.map((m) => {
                      const inputDia = m.purchase?.input_diameter;
                      const outputDia = m.output_diameter || m.purchase?.output_diameter;

                      return (
                        <tr key={m.movement_id} className="hover:bg-slate-900/50 transition-colors">
                          
                          {/* Purchase ID */}
                          <td className="py-3 px-3 font-mono">
                            <Link
                              href={`/purchases/${m.purchase_id}`}
                              className="font-bold text-blue-400 hover:underline flex items-center gap-1"
                            >
                              <span>{shortUuid(m.purchase_id)}</span>
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                            <div className="text-[10px] text-slate-400">
                              {m.purchase?.invoice_number || 'N/A'} ({m.purchase?.grade})
                            </div>
                          </td>

                          {/* Company & Flow */}
                          <td className="py-3 px-3">
                            <div className="font-semibold text-slate-200">{m.company?.company_name || 'N/A'}</div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-0.5">
                              <span className={`px-1.5 py-0.2 rounded border ${getLocationBadge(m.from_location)}`}>
                                {m.from_location}
                              </span>
                              <ArrowRight className="h-3 w-3 text-slate-500" />
                              <span className={`px-1.5 py-0.2 rounded border ${getLocationBadge(m.to_location)}`}>
                                {m.to_location}
                              </span>
                            </div>
                          </td>

                          {/* Sent Date */}
                          <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap text-[11px]">
                            {formatDate(m.movement_date)}
                          </td>

                          {/* Input Diameter */}
                          <td className="py-3 px-3 text-center font-mono font-medium text-amber-300">
                            {inputDia ? `${inputDia.toFixed(2)}mm` : '-'}
                          </td>

                          {/* Output Diameter */}
                          <td className="py-3 px-3 text-center font-mono font-bold text-cyan-400">
                            {outputDia ? `${Number(outputDia).toFixed(2)}mm` : '-'}
                          </td>

                          {/* Weight Sent */}
                          <td className="py-3 px-3 text-right font-mono font-bold text-white whitespace-nowrap text-sm">
                            {formatWeight(m.weight)}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-3 text-center whitespace-nowrap font-mono">
                            <span className={`rounded border px-2 py-0.5 text-[10px] font-bold ${getStatusBadge(m.status)}`}>
                              {m.status}
                            </span>
                          </td>

                          {/* Remarks */}
                          <td className="py-3 px-3 text-slate-400 max-w-[180px] truncate text-[11px]">
                            {m.remarks || '-'}
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>

      <MovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        purchases={purchases}
        companies={companies}
        movements={movements}
        onSave={addMovement}
      />

    </div>
  );
}
