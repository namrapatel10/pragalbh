'use client';

import React, { useState } from 'react';
import { 
  Settings, 
  Building2, 
  Tag, 
  PlusCircle, 
  Search, 
  Edit3, 
  Trash2, 
  AlertCircle,
  Phone,
  UserCheck,
  CheckCircle2,
  Boxes
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { CompanyModal } from '@/components/companies/company-modal';
import { GradeModal } from '@/components/companies/grade-modal';
import { Company, CompanyType, SteelGrade } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export default function SettingsPage() {
  const { 
    companies, 
    grades, 
    purchases,
    addCompany, 
    updateCompany, 
    deleteCompany,
    addGrade,
    updateGrade,
    deleteGrade
  } = useCoilStore();

  const [activeTab, setActiveTab] = useState<'COMPANIES' | 'GRADES'>('COMPANIES');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [companyTypeFilter, setCompanyTypeFilter] = useState<string>('ALL');

  // Modal states for Company
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState<boolean>(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  // Modal states for Grade
  const [isGradeModalOpen, setIsGradeModalOpen] = useState<boolean>(false);
  const [editingGrade, setEditingGrade] = useState<SteelGrade | null>(null);
  const [gradeToDelete, setGradeToDelete] = useState<SteelGrade | null>(null);

  // Filter Companies
  const filteredCompanies = companies.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.company_name.toLowerCase().includes(q) ||
      (c.contact_person && c.contact_person.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q));
    const matchesType = companyTypeFilter === 'ALL' || c.company_type === companyTypeFilter;
    return matchesSearch && matchesType;
  });

  // Filter Grades
  const filteredGrades = (grades || []).filter((g) => {
    const q = searchQuery.toLowerCase().trim();
    return !q || g.grade_name.toLowerCase().includes(q) || (g.description && g.description.toLowerCase().includes(q));
  });

  // Handlers for Company
  const handleOpenAddCompany = () => {
    setEditingCompany(null);
    setIsCompanyModalOpen(true);
  };

  const handleOpenEditCompany = (company: Company) => {
    setEditingCompany(company);
    setIsCompanyModalOpen(true);
  };

  const handleSaveCompany = async (data: any) => {
    if (editingCompany) {
      await updateCompany(data);
    } else {
      await addCompany(data);
    }
  };

  const handleConfirmDeleteCompany = async () => {
    if (companyToDelete) {
      await deleteCompany(companyToDelete.company_id);
      setCompanyToDelete(null);
    }
  };

  // Handlers for Grade
  const handleOpenAddGrade = () => {
    setEditingGrade(null);
    setIsGradeModalOpen(true);
  };

  const handleOpenEditGrade = (grade: SteelGrade) => {
    setEditingGrade(grade);
    setIsGradeModalOpen(true);
  };

  const handleSaveGrade = async (data: any) => {
    if (editingGrade) {
      await updateGrade(data);
    } else {
      await addGrade(data);
    }
  };

  const handleConfirmDeleteGrade = async () => {
    if (gradeToDelete) {
      await deleteGrade(gradeToDelete.grade_id);
      setGradeToDelete(null);
    }
  };

  const getBadgeColor = (type: CompanyType) => {
    switch (type) {
      case 'Supplier':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'Annealing':
        return 'bg-orange-500/10 text-orange-300 border-orange-500/30';
      case 'Wire Draw':
        return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto w-full">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Settings className="h-6 w-6 text-indigo-400" />
                <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight uppercase">
                  MASTER SETTINGS & DATA MANAGEMENT
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Configure registered companies, suppliers, wire draw processors, and steel grade masters.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {activeTab === 'COMPANIES' ? (
                <button
                  onClick={handleOpenAddCompany}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-500 hover:to-blue-500 transition-all font-mono"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Add Company</span>
                </button>
              ) : (
                <button
                  onClick={handleOpenAddGrade}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-amber-500/20 hover:from-amber-500 hover:to-orange-500 transition-all font-mono"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Add Steel Grade</span>
                </button>
              )}
            </div>
          </div>

          {/* Tabs Control */}
          <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
            <button
              onClick={() => { setActiveTab('COMPANIES'); setSearchQuery(''); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs font-bold transition-all ${
                activeTab === 'COMPANIES'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>Master Companies ({companies.length})</span>
            </button>

            <button
              onClick={() => { setActiveTab('GRADES'); setSearchQuery(''); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs font-bold transition-all ${
                activeTab === 'GRADES'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              <Tag className="h-4 w-4" />
              <span>Master Steel Grades ({(grades || []).length})</span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="erp-card rounded-2xl p-4 border border-slate-800 bg-slate-900/80">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative sm:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={activeTab === 'COMPANIES' ? 'Search Company Name, Contact Person, Phone...' : 'Search Steel Grade Name or Specs...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>

              {activeTab === 'COMPANIES' && (
                <select
                  value={companyTypeFilter}
                  onChange={(e) => setCompanyTypeFilter(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                >
                  <option value="ALL">All Categories</option>
                  <option value="Supplier">Supplier Companies</option>
                  <option value="Annealing">Annealing Companies</option>
                  <option value="Wire Draw">Wire Draw Companies</option>
                </select>
              )}
            </div>
          </div>

          {/* TAB 1: MASTER COMPANIES TABLE */}
          {activeTab === 'COMPANIES' && (
            <div className="erp-card rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/90">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider bg-slate-950">
                      <th className="py-3 px-4">Company Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Contact Person</th>
                      <th className="py-3 px-4">Phone Number</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans">
                    {filteredCompanies.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-slate-500 font-mono text-xs">
                          No registered companies found matching search filters.
                        </td>
                      </tr>
                    ) : (
                      filteredCompanies.map((c) => (
                        <tr key={c.company_id} className="hover:bg-slate-800/50 transition-colors">
                          
                          <td className="py-3 px-4 font-mono font-bold text-white">
                            {c.company_name}
                          </td>

                          <td className="py-3 px-4 font-mono">
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${getBadgeColor(c.company_type)}`}>
                              {c.company_type}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-slate-300">
                            {c.contact_person ? (
                              <span className="flex items-center gap-1.5">
                                <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                                <span>{c.contact_person}</span>
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>

                          <td className="py-3 px-4 font-mono text-slate-300">
                            {c.phone ? (
                              <span className="flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-slate-500" />
                                <span>{c.phone}</span>
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>

                          <td className="py-3 px-4 text-right font-mono">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleOpenEditCompany(c)}
                                className="rounded-lg bg-indigo-600/20 border border-indigo-500/30 p-1.5 text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all"
                                title="Edit Company"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => setCompanyToDelete(c)}
                                className="rounded-lg bg-rose-600/20 border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-600 hover:text-white transition-all"
                                title="Delete Company"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: MASTER STEEL GRADES TABLE */}
          {activeTab === 'GRADES' && (
            <div className="erp-card rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/90">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider bg-slate-950">
                      <th className="py-3 px-4">Steel Grade Name</th>
                      <th className="py-3 px-4">Description & Specifications</th>
                      <th className="py-3 px-4 text-center">Linked Purchase Orders</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans">
                    {filteredGrades.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-10 text-center text-slate-500 font-mono text-xs">
                          No steel grades configured yet.
                        </td>
                      </tr>
                    ) : (
                      filteredGrades.map((g) => {
                        const linkedPurchasesCount = purchases.filter((p) => p.grade === g.grade_name).length;
                        return (
                          <tr key={g.grade_id} className="hover:bg-slate-800/50 transition-colors">
                            
                            <td className="py-3 px-4 font-mono font-bold text-amber-300 text-sm">
                              {g.grade_name}
                            </td>

                            <td className="py-3 px-4 text-slate-300 max-w-md">
                              {g.description || <span className="text-slate-600 italic">No description provided</span>}
                            </td>

                            <td className="py-3 px-4 text-center font-mono">
                              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                                {linkedPurchasesCount} Invoices
                              </span>
                            </td>

                            <td className="py-3 px-4 text-right font-mono">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleOpenEditGrade(g)}
                                  className="rounded-lg bg-amber-600/20 border border-amber-500/30 p-1.5 text-amber-300 hover:bg-amber-600 hover:text-white transition-all"
                                  title="Edit Steel Grade"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => setGradeToDelete(g)}
                                  className="rounded-lg bg-rose-600/20 border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-600 hover:text-white transition-all"
                                  title="Delete Steel Grade"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Modals */}
      <CompanyModal
        isOpen={isCompanyModalOpen}
        initialData={editingCompany}
        onClose={() => { setIsCompanyModalOpen(false); setEditingCompany(null); }}
        onSave={handleSaveCompany}
      />

      <GradeModal
        isOpen={isGradeModalOpen}
        initialData={editingGrade}
        onClose={() => { setIsGradeModalOpen(false); setEditingGrade(null); }}
        onSave={handleSaveGrade}
      />

      {/* Delete Company Confirmation Dialog */}
      {companyToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="erp-card w-full max-w-sm rounded-2xl p-6 border border-rose-500/30 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-mono uppercase">Delete Company</h3>
                <p className="text-xs text-slate-400">Confirm permanent removal</p>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              Are you sure you want to delete <strong className="text-white font-mono">{companyToDelete.company_name}</strong>? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setCompanyToDelete(null)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteCompany}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 font-mono shadow-lg shadow-rose-600/30"
              >
                Delete Company
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Grade Confirmation Dialog */}
      {gradeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="erp-card w-full max-w-sm rounded-2xl p-6 border border-rose-500/30 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-mono uppercase">Delete Steel Grade</h3>
                <p className="text-xs text-slate-400">Confirm permanent removal</p>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              Are you sure you want to delete steel grade <strong className="text-amber-300 font-mono">{gradeToDelete.grade_name}</strong>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setGradeToDelete(null)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteGrade}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 font-mono shadow-lg shadow-rose-600/30"
              >
                Delete Grade
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
