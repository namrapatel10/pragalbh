'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  ArrowLeftRight, 
  Building2, 
  ShieldAlert, 
  History, 
  Layers,
  Factory,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Dashboard',
      href: '/',
      icon: LayoutDashboard,
    },
    {
      name: 'Purchases & Stock',
      href: '/purchases',
      icon: ShoppingCart,
    },
    {
      name: 'Supplier Dashboard',
      href: '/suppliers',
      icon: Building2,
    },
    {
      name: 'Movement Ledger',
      href: '/movements',
      icon: ArrowLeftRight,
    },
    {
      name: 'Loss Management',
      href: '/loss-management',
      icon: ShieldAlert,
    },
    {
      name: 'Activity Audit Logs',
      href: '/audit-logs',
      icon: History,
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
    },
  ];

  return (
    <aside className="w-64 shrink-0 hidden md:block border-r border-slate-800/80 bg-slate-950/60 min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-6">
        <div>
          <h2 className="px-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase font-mono">
            ERP Navigation
          </h2>
          <nav className="mt-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold font-mono transition-all',
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600/20 to-blue-600/10 text-indigo-400 border border-indigo-500/30 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  )}
                >
                  <Icon className={cn('h-4 w-4', isActive ? 'text-indigo-400' : 'text-slate-500')} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Process Flow Overview Legend */}
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 font-mono">
            <Layers className="h-3.5 w-3.5 text-indigo-400" />
            <span>Process Flow</span>
          </div>
          <div className="space-y-1.5 text-[11px] text-slate-400 font-mono">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400"></span> Supplier
              </span>
              <span className="text-slate-500">Origin</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-orange-500"></span> Annealing
              </span>
              <span className="text-slate-500">Optional</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span> Wire Draw
              </span>
              <span className="text-slate-500">Mandatory</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span> Factory
              </span>
              <span className="text-slate-500">Final</span>
            </div>
          </div>
        </div>

      </div>
    </aside>
  );
};
