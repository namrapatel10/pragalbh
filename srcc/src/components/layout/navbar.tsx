'use client';

import React from 'react';
import Link from 'next/link';
import { 
  PackageCheck, 
  PlusCircle, 
  ArrowLeftRight, 
  Database, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  Boxes,
  LogOut
} from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth-context';

interface NavbarProps {
  onOpenNewPurchase?: () => void;
  onOpenNewMovement?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenNewPurchase,
  onOpenNewMovement,
}) => {
  const hasSupabase = isSupabaseConfigured();
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-purple-600 to-blue-600 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Boxes className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-lg text-white font-mono">
                  PRAGALBH OVERSEAS
                </span>
                <span className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-400 border border-indigo-500/20">
                  ERP v1.0
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Wire Coil Raw Material Tracking System</p>
            </div>
          </Link>
        </div>

        {/* Database Status Indicator & Quick Action Buttons */}
        <div className="flex items-center gap-3">
          
          {/* Database Pill */}
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-xs">
            <Database className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-400">Database:</span>
            {hasSupabase ? (
              <span className="flex items-center gap-1 font-medium text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> Supabase RLS
              </span>
            ) : (
              <span className="flex items-center gap-1 font-medium text-amber-400">
                <AlertCircle className="h-3 w-3" /> Local Reactive Store
              </span>
            )}
          </div>

          {/* Quick Log Movement Button */}
          {onOpenNewMovement && (
            <button
              onClick={onOpenNewMovement}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 active:scale-95 transition-all"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span>Log Movement</span>
            </button>
          )}

          {/* Quick Purchase Button */}
          {onOpenNewPurchase && (
            <button
              onClick={onOpenNewPurchase}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white active:scale-95 transition-all"
            >
              <PlusCircle className="h-4 w-4 text-indigo-400" />
              <span>New Purchase</span>
            </button>
          )}

          {/* Logout Button */}
          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-600 hover:text-white active:scale-95 transition-all font-mono"
            title="Sign out of Admin Session"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>

        </div>
      </div>
    </header>
  );
};
