import type { Category } from '../types';

export const CATEGORY_COLORS: Record<Category, { bg: string; text: string; border: string; light: string }> = {
  Karbohidrat: { bg: 'bg-amber-500', text: 'text-amber-700', border: 'border-amber-400', light: 'bg-amber-50' },
  Protein: { bg: 'bg-rose-500', text: 'text-rose-700', border: 'border-rose-400', light: 'bg-rose-50' },
  Sayur: { bg: 'bg-emerald-500', text: 'text-emerald-700', border: 'border-emerald-400', light: 'bg-emerald-50' },
  Buah: { bg: 'bg-violet-500', text: 'text-violet-700', border: 'border-violet-400', light: 'bg-violet-50' },
  Tambahan: { bg: 'bg-sky-500', text: 'text-sky-700', border: 'border-sky-400', light: 'bg-sky-50' },
};

export const CATEGORY_EMOJI: Record<Category, string> = {
  Karbohidrat: '🍚',
  Protein: '🍗',
  Sayur: '🥬',
  Buah: '🍎',
  Tambahan: '🥛',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  Karbohidrat: 'Karbohidrat',
  Protein: 'Protein',
  Sayur: 'Sayur',
  Buah: 'Buah',
  Tambahan: 'Tambahan',
};

export const DEFAULT_SLOTS = [
  { id: 'slot-karbo', category: 'Karbohidrat' as Category, label: 'Karbohidrat', items: [], maxItems: 3 },
  { id: 'slot-protein', category: 'Protein' as Category, label: 'Protein', items: [], maxItems: 4 },
  { id: 'slot-sayur', category: 'Sayur' as Category, label: 'Sayur', items: [], maxItems: 3 },
  { id: 'slot-buah', category: 'Buah' as Category, label: 'Buah', items: [], maxItems: 2 },
  { id: 'slot-tambahan', category: 'Tambahan' as Category, label: 'Tambahan', items: [], maxItems: 3 },
];

// Simplified school-level target mapping (maps school level → default nutrition target group id)
export const SCHOOL_LEVEL_OPTIONS = [
  { value: 'sd', label: 'SD', targetGroupId: 'sd_putra_10_12' },
  { value: 'smp', label: 'SMP', targetGroupId: 'smp_putra_13_15' },
  { value: 'sma', label: 'SMA', targetGroupId: 'sma_putra_16_18' },
];

export const STATUS_COLORS = {
  'kurang': { color: '#94A3B8', bg: 'bg-slate-400', label: 'Kurang' },
  'mendekati': { color: '#F59E0B', bg: 'bg-amber-500', label: 'Mendekati' },
  'tepat': { color: '#16A34A', bg: 'bg-green-600', label: 'Tepat' },
  'berlebih': { color: '#F97316', bg: 'bg-orange-500', label: 'Berlebih' },
  'sangat-berlebih': { color: '#DC2626', bg: 'bg-red-600', label: 'Sangat Berlebih' },
};
