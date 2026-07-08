import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Drumstick, Droplets, Wheat, Leaf, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/omprengStore';
import { calculateTotalNutrition, getNutritionStatus, getPercentage, calculateTotalPrice, formatRupiah } from '../../lib/nutrition';
import { STATUS_COLORS } from '../../lib/constants';
import type { NutritionStatus } from '../../types';

function ProgressRow({ label, icon, actual, target, unit }: {
  label: string; icon: React.ReactNode; actual: number; target: number; unit: string;
}) {
  const pct = getPercentage(actual, target);
  const status = getNutritionStatus(actual, target);
  const sc = STATUS_COLORS[status];
  const clampedPct = Math.min(pct, 150);

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          {icon}
          <span className="text-xs font-semibold text-ink-DEFAULT">{label}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-mono font-bold" style={{ color: sc.color }}>
            {actual.toFixed(1)}
          </span>
          <span className="text-[10px] text-ink-soft">/ {target}{unit}</span>
        </div>
      </div>
      <div className="progress-bar-track">
        <motion.div
          className="progress-bar-fill"
          style={{ backgroundColor: sc.color }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(clampedPct, 100)}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
      <div className="flex items-center justify-between mt-0.5">
        <span className="text-[10px] font-medium" style={{ color: sc.color }}>{sc.label}</span>
        <span className="text-[10px] text-ink-soft">{pct}%</span>
      </div>
    </div>
  );
}

export default function NutritionPanel() {
  const slots = useAppStore(s => s.slots);
  const targetGroups = useAppStore(s => s.targetGroups);
  const targetGroupId = useAppStore(s => s.targetGroupId);

  const allItems = useMemo(() => slots.flatMap(s => s.items), [slots]);
  const total = useMemo(() => calculateTotalNutrition(allItems), [allItems]);
  const totalPrice = useMemo(() => calculateTotalPrice(allItems), [allItems]);
  const target = useMemo(() => targetGroups.find(g => g.id === targetGroupId), [targetGroups, targetGroupId]);

  if (!target) {
    return <div className="p-4 text-sm text-ink-soft">Memuat target gizi...</div>;
  }

  const t = target.targets;

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-800 text-white px-4 py-3">
        <h3 className="font-mono font-bold text-sm tracking-wider uppercase">Nutrition Facts</h3>
        <p className="text-[10px] text-slate-400 mt-0.5">Informasi Nilai Gizi</p>
      </div>

      <div className="p-4">
        {/* Calorie highlight */}
        <div className="mb-4 pb-3 border-b-4 border-slate-800">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] text-ink-soft uppercase tracking-wider">Jumlah Kalori</p>
              <p className="font-mono text-3xl font-extrabold text-ink-DEFAULT">{Math.round(total.calories)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-ink-soft">Target</p>
              <p className="font-mono text-lg font-bold text-ink-muted">{t.calories.target} kcal</p>
            </div>
          </div>
        </div>

        {/* Main nutrients */}
        <div className="border-b border-slate-200 pb-3 mb-3">
          <ProgressRow label="Kalori" icon={<Flame className="w-3.5 h-3.5 text-orange-500" />}
            actual={total.calories} target={t.calories.target} unit=" kcal" />
          <ProgressRow label="Protein" icon={<Drumstick className="w-3.5 h-3.5 text-rose-500" />}
            actual={total.protein} target={t.protein.target} unit="g" />
          <ProgressRow label="Lemak" icon={<Droplets className="w-3.5 h-3.5 text-amber-500" />}
            actual={total.fat} target={t.fat.target} unit="g" />
          <ProgressRow label="Karbohidrat" icon={<Wheat className="w-3.5 h-3.5 text-yellow-600" />}
            actual={total.carbs} target={t.carbs.target} unit="g" />
        </div>

        {/* Secondary */}
        <div className="space-y-2 mb-3">
          <div className="flex justify-between text-xs">
            <span className="flex items-center gap-1 text-ink-muted"><Leaf className="w-3 h-3" /> Serat</span>
            <span className="font-mono font-semibold">{total.fiber.toFixed(1)}g</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="flex items-center gap-1 text-ink-muted"><AlertTriangle className="w-3 h-3" /> Sodium</span>
            <span className="font-mono font-semibold">{Math.round(total.sodium)} mg</span>
          </div>
        </div>

        {/* Price */}
        <div className="pt-3 border-t border-slate-200">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-ink-muted">💰 Estimasi Biaya</span>
            <span className="font-mono font-bold text-brand-600">{formatRupiah(totalPrice)}</span>
          </div>
        </div>

        {/* Target group label */}
        <div className="mt-3 pt-3 border-t border-slate-200">
          <p className="text-[10px] text-ink-soft text-center">
            Target: <strong>{target.label}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
