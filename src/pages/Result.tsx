import { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { ChefHat, Download, Share2, ArrowLeft, Copy } from 'lucide-react';
import { useAppStore } from '../store/omprengStore';
import { calculateTotalNutrition, calculateTotalPrice, formatRupiah, getNutritionStatus, getPercentage } from '../lib/nutrition';
import { CATEGORY_EMOJI, STATUS_COLORS } from '../lib/constants';

export default function Result() {
  const navigate = useNavigate();
  const exportRef = useRef<HTMLDivElement>(null);
  const { menuName, slots, targetGroups, targetGroupId } = useAppStore();

  const allItems = useMemo(() => slots.flatMap(s => s.items), [slots]);
  const total = useMemo(() => calculateTotalNutrition(allItems), [allItems]);
  const totalPrice = useMemo(() => calculateTotalPrice(allItems), [allItems]);
  const target = useMemo(() => targetGroups.find(g => g.id === targetGroupId), [targetGroups, targetGroupId]);

  const handleDownload = async () => {
    if (!exportRef.current) return;
    try {
      const dataUrl = await toPng(exportRef.current, {
        width: 1080, height: 1350, pixelRatio: 2,
        backgroundColor: '#F8FAFC',
      });
      const link = document.createElement('a');
      link.download = `${menuName || 'MBG'}-siapimbg.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${menuName || 'Menu MBG'} - Siapimbg`,
          text: `Lihat racikan MBG saya: ${menuName}! ${Math.round(total.calories)} kcal, ${total.protein.toFixed(1)}g protein.`,
          url: window.location.origin,
        });
      } catch { /* cancelled */ }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link disalin!');
    }
  };

  const handleCopyRecipe = () => {
    const text = [
      `🍽️ ${menuName || 'Menu MBG'}`,
      `Target: ${target?.label || ''}`,
      '',
      ...slots.filter(s => s.items.length > 0).map(s =>
        `${CATEGORY_EMOJI[s.category]} ${s.label}:\n${s.items.map(i => `  • ${i.name} (${i.nutrition.calories} kcal)`).join('\n')}`
      ),
      '',
      `📊 Total: ${Math.round(total.calories)} kcal | Protein ${total.protein.toFixed(1)}g | Lemak ${total.fat.toFixed(1)}g | Karbo ${total.carbs.toFixed(1)}g`,
      `💰 Estimasi: ${formatRupiah(totalPrice)}`,
      '',
      '— Dibuat dengan Siapimbg',
    ].join('\n');
    navigator.clipboard.writeText(text);
    alert('Resep disalin!');
  };

  if (allItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-muted p-4">
        <div className="text-center">
          <p className="text-4xl mb-4">🍽️</p>
          <h2 className="font-display font-bold text-xl mb-2">Belum ada racikan</h2>
          <p className="text-ink-muted text-sm mb-6">Susun menu di workspace terlebih dahulu.</p>
          <button onClick={() => navigate('/workspace')} className="btn-primary">
            <ArrowLeft className="w-4 h-4" /> Ke Workspace
          </button>
        </div>
      </div>
    );
  }

  const t = target?.targets;
  const nutrients = t ? [
    { label: 'Kalori', val: total.calories, tgt: t.calories.target, unit: 'kcal' },
    { label: 'Protein', val: total.protein, tgt: t.protein.target, unit: 'g' },
    { label: 'Lemak', val: total.fat, tgt: t.fat.target, unit: 'g' },
    { label: 'Karbo', val: total.carbs, tgt: t.carbs.target, unit: 'g' },
  ] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <button onClick={() => navigate('/workspace')} className="btn-ghost">
            <ArrowLeft className="w-4 h-4" /> Racik Lagi
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-emerald-400 flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-sm">Siapimbg</span>
          </div>
        </motion.div>

        {/* Export preview card */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <div ref={exportRef} className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200"
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            {/* Card header */}
            <div className="bg-gradient-to-r from-brand-600 to-emerald-500 px-6 py-5 text-white">
              <div className="flex items-center gap-2 mb-1 opacity-80">
                <ChefHat className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Siapimbg — Menu MBG</span>
              </div>
              <h1 className="font-display font-extrabold text-2xl">{menuName || 'Menu MBG'}</h1>
              {target && <p className="text-xs opacity-70 mt-1">Target: {target.label}</p>}
            </div>

            {/* Items grid */}
            <div className="px-6 py-5">
              <div className="grid grid-cols-2 gap-3 mb-5">
                {slots.filter(s => s.items.length > 0).map(slot => (
                  <div key={slot.id} className="rounded-xl border border-slate-100 p-3">
                    <p className="text-xs font-bold text-ink-muted mb-2 flex items-center gap-1">
                      {CATEGORY_EMOJI[slot.category]} {slot.label}
                    </p>
                    {slot.items.map(item => (
                      <div key={item.id} className="flex justify-between items-center py-1">
                        <span className="text-sm font-medium text-ink-DEFAULT">{item.name}</span>
                        <span className="text-xs font-mono text-ink-soft">{item.nutrition.calories} kcal</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Nutrition summary */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <p className="text-xs font-bold text-ink-muted mb-3 uppercase tracking-wider">Ringkasan Gizi</p>
                <div className="grid grid-cols-4 gap-3">
                  {nutrients.map(n => {
                    const status = getNutritionStatus(n.val, n.tgt);
                    const sc = STATUS_COLORS[status];
                    return (
                      <div key={n.label} className="text-center">
                        <p className="text-[10px] text-ink-soft">{n.label}</p>
                        <p className="font-mono font-bold text-lg" style={{ color: sc.color }}>{n.val.toFixed(n.unit === 'kcal' ? 0 : 1)}</p>
                        <p className="text-[10px] text-ink-soft">/ {n.tgt} {n.unit}</p>
                        <p className="text-[9px] font-semibold mt-0.5" style={{ color: sc.color }}>{getPercentage(n.val, n.tgt)}%</p>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200 flex justify-between text-xs">
                  <span className="text-ink-muted">Serat: {total.fiber.toFixed(1)}g | Na: {Math.round(total.sodium)}mg</span>
                  <span className="font-bold text-brand-600">{formatRupiah(totalPrice)}</span>
                </div>
              </div>

              {/* Watermark */}
              <div className="mt-4 text-center">
                <p className="text-[10px] text-ink-soft">Dibuat dengan ❤️ di <strong>Siapimbg</strong> — siapimbg.app</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button onClick={handleDownload} className="btn-primary text-sm" id="btn-download">
            <Download className="w-4 h-4" /> PNG
          </button>
          <button onClick={handleShare} className="btn-secondary text-sm" id="btn-share">
            <Share2 className="w-4 h-4" /> Bagikan
          </button>
          <button onClick={handleCopyRecipe} className="btn-secondary text-sm" id="btn-copy">
            <Copy className="w-4 h-4" /> Salin Resep
          </button>
          <button onClick={() => navigate('/workspace')} className="btn-ghost text-sm border border-slate-200" id="btn-back">
            <ArrowLeft className="w-4 h-4" /> Racik Lagi
          </button>
        </motion.div>
      </div>
    </div>
  );
}
