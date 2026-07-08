import { useDroppable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { useAppStore } from '../../store/omprengStore';
import { CATEGORY_COLORS, CATEGORY_EMOJI } from '../../lib/constants';
import type { OmprengSlot as SlotType } from '../../types';

// ============================================================================
// ⚠️ ADJUST OMPRENG POSITIONS HERE ⚠️
// Ubah persentase top, left, width, dan height di bawah ini untuk 
// menyesuaikan posisi kotak drop dengan lekukan gambar ompreng.png Anda.
// ============================================================================
const OMPRENG_LAYOUT = {
  karbo:    { top: '10%', left: '6%',  width: '27%', height: '38%' },
  protein:  { top: '10%', left: '36%', width: '27%', height: '38%' },
  buah:     { top: '10%', left: '66%', width: '27%', height: '38%' },
  sayur:    { top: '53%', left: '6%',  width: '57%', height: '38%' },
  tambahan: { top: '53%', left: '66%', width: '27%', height: '38%', isCircle: true },
};

function SlotZone({ slot, className = '', isCircle = false }: { slot: SlotType; className?: string; isCircle?: boolean }) {
  const removeItem = useAppStore(s => s.removeItemFromSlot);
  const { isOver, setNodeRef } = useDroppable({ id: slot.id, data: { category: slot.category } });
  const colors = CATEGORY_COLORS[slot.category];

  return (
    <div
      ref={setNodeRef}
      className={`relative flex flex-col w-full h-full p-2
        border-2 border-dashed border-white/50 backdrop-blur-[2px]
        ${colors.text}
        ${isOver ? 'bg-white/60 border-brand-500 scale-[1.02] shadow-xl' : 'bg-white/20 hover:bg-white/40'}
        ${isCircle ? 'rounded-[50%]' : 'rounded-3xl'}
        transition-all duration-300 ease-out overflow-hidden ${className}`}
    >
      <div className={`flex items-center gap-1 mb-1 ${isCircle ? 'justify-center mt-2' : ''}`}>
        <span className="text-sm lg:text-base">{CATEGORY_EMOJI[slot.category]}</span>
        <span className="text-[10px] lg:text-xs font-bold drop-shadow-sm bg-white/50 px-1 rounded">{slot.label}</span>
      </div>

      {slot.items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-600/70">
          <Plus className={`w-4 h-4 lg:w-5 lg:h-5 mb-0.5 ${isOver ? 'scale-110 text-brand-500' : ''} transition-transform`} />
        </div>
      ) : (
        <div className={`flex-1 overflow-y-auto space-y-1 scrollbar-none pb-1 ${isCircle ? 'px-2' : ''}`}>
          <AnimatePresence>
            {slot.items.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, x: 20 }}
                transition={{ type: 'spring', damping: 20 }}
                className="flex items-center gap-1.5 p-1 rounded-xl bg-white/90 shadow-sm border border-white group"
              >
                <div className={`w-6 h-6 rounded-lg ${colors.light} flex items-center justify-center text-xs flex-shrink-0`}>
                  {CATEGORY_EMOJI[item.category]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] lg:text-[11px] font-bold text-slate-800 leading-tight truncate">{item.name}</p>
                  <p className="text-[8px] lg:text-[9px] text-slate-500">{item.nutrition.calories} kcal</p>
                </div>
                <button
                  onClick={() => removeItem(slot.id, item.id)}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded-md hover:bg-red-50 text-red-400 hover:text-red-600 transition-all flex-shrink-0"
                  aria-label={`Hapus ${item.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default function Ompreng() {
  const slots = useAppStore(s => s.slots);

  const karbo = slots[0];
  const protein = slots[1];
  const sayur = slots[2];
  const buah = slots[3];
  const tambahan = slots[4];

  return (
    <div className="relative w-full max-w-3xl mx-auto select-none">
      {/* Base Image */}
      <img 
        src="/assets/ompreng/ompreng.png" 
        alt="Nampan Ompreng MBG" 
        className="w-full h-auto block drop-shadow-2xl pointer-events-none"
      />

      {/* Slots Overlay (Absolute Positioning) */}
      <div className="absolute inset-0">
        {karbo && (
          <div className="absolute" style={OMPRENG_LAYOUT.karbo}>
            <SlotZone slot={karbo} />
          </div>
        )}
        {protein && (
          <div className="absolute" style={OMPRENG_LAYOUT.protein}>
            <SlotZone slot={protein} />
          </div>
        )}
        {buah && (
          <div className="absolute" style={OMPRENG_LAYOUT.buah}>
            <SlotZone slot={buah} />
          </div>
        )}
        {sayur && (
          <div className="absolute" style={OMPRENG_LAYOUT.sayur}>
            <SlotZone slot={sayur} />
          </div>
        )}
        {tambahan && (
          <div className="absolute" style={OMPRENG_LAYOUT.tambahan}>
            <SlotZone slot={tambahan} isCircle={OMPRENG_LAYOUT.tambahan.isCircle} />
          </div>
        )}
      </div>
    </div>
  );
}
