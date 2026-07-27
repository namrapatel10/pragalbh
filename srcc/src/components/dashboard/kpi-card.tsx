'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color: 'supplier' | 'annealing' | 'wiredraw' | 'factory' | 'indigo' | 'rose' | 'emerald';
  badgeText?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  badgeText,
}) => {
  const colorStyles = {
    supplier: {
      border: 'border-amber-500/30 hover:border-amber-500/60',
      bgIcon: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      glow: 'glow-supplier',
    },
    annealing: {
      border: 'border-orange-500/30 hover:border-orange-500/60',
      bgIcon: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      badge: 'bg-orange-500/10 text-orange-300 border-orange-500/30',
      glow: 'glow-annealing',
    },
    wiredraw: {
      border: 'border-blue-500/30 hover:border-blue-500/60',
      bgIcon: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      badge: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
      glow: 'glow-wiredraw',
    },
    factory: {
      border: 'border-emerald-500/30 hover:border-emerald-500/60',
      bgIcon: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
      glow: 'glow-factory',
    },
    indigo: {
      border: 'border-indigo-500/30 hover:border-indigo-500/60',
      bgIcon: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
      glow: '',
    },
    rose: {
      border: 'border-rose-500/30 hover:border-rose-500/60',
      bgIcon: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
      glow: '',
    },
    emerald: {
      border: 'border-emerald-500/30 hover:border-emerald-500/60',
      bgIcon: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
      glow: '',
    },
  };

  const style = colorStyles[color];

  return (
    <div
      className={cn(
        'erp-card erp-card-hover rounded-xl p-5 relative overflow-hidden transition-all',
        style.border,
        style.glow
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase font-mono">
          {title}
        </span>
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg border', style.bgIcon)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-black text-white tracking-tight font-mono">
          {value}
        </span>
        {badgeText && (
          <span className={cn('rounded px-2 py-0.5 text-[11px] font-semibold border', style.badge)}>
            {badgeText}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs text-slate-400">
          {subtitle}
        </p>
      )}
    </div>
  );
};
