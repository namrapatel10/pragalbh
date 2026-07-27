'use client';

import React, { useState, useEffect } from 'react';
import { X, Tag, AlertCircle } from 'lucide-react';
import { SteelGrade } from '@/lib/types';

interface GradeModalProps {
  isOpen: boolean;
  initialData?: SteelGrade | null;
  onClose: () => void;
  onSave: (data: any) => Promise<any>;
}

export const GradeModal: React.FC<GradeModalProps> = ({
  isOpen,
  initialData,
  onClose,
  onSave,
}) => {
  const [gradeName, setGradeName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setGradeName(initialData.grade_name);
      setDescription(initialData.description || '');
    } else {
      setGradeName('');
      setDescription('');
    }
    setErrorMsg('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!gradeName.trim()) {
      setErrorMsg('Steel grade name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (initialData) {
        await onSave({
          ...initialData,
          grade_name: gradeName.trim(),
          description: description.trim(),
        });
      } else {
        await onSave({
          grade_name: gradeName.trim(),
          description: description.trim(),
        });
      }

      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save steel grade.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="erp-card w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-700 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono uppercase">
                {initialData ? 'EDIT STEEL GRADE' : 'ADD STEEL GRADE'}
              </h3>
              <p className="text-xs text-slate-400">Configure master steel grade specification</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs font-semibold text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Steel Grade Name *
            </label>
            <input
              type="text"
              placeholder="e.g., SAE 1008, HC 80B, CHQ 10B21, EN 8"
              value={gradeName}
              onChange={(e) => setGradeName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Description / Specs
            </label>
            <textarea
              rows={3}
              placeholder="e.g., High Carbon Steel Wire Rod for Fasteners & Cold Heading"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-amber-500/20 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 transition-all font-mono"
            >
              {isSubmitting ? 'Saving...' : initialData ? 'Update Grade' : 'Save Grade'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
