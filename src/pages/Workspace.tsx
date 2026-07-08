import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DndContext, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, RotateCcw, Save, ChevronDown, ArrowRight, Trash2 } from 'lucide-react';
import { useAppStore } from '../store/omprengStore';
import Drawer from '../components/workspace/Drawer';
import Ompreng from '../components/workspace/Ompreng';
import NutritionPanel from '../components/workspace/NutritionPanel';
import { calculateTotalNutrition, canSaveRacikan } from '../lib/nutrition';
import { CATEGORY_EMOJI, SCHOOL_LEVEL_OPTIONS } from '../lib/constants';
import type { LaukItem } from '../types';

export default function Workspace() {
  const navigate = useNavigate();
  const nameRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const {
    menuName, setMenuName, targetGroupId, setTargetGroupId,
    slots, drawerOpen, toggleDrawer, setDrawerOpen,
    addItemToSlot, catalog, targetGroups, resetWorkspace,
  } = useAppStore();

  const [activeDrag, setActiveDrag] = useState<LaukItem | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 8 } });
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } });
  const sensors = useSensors(mouseSensor, touchSensor);

  const allItems = useMemo(() => slots.flatMap(s => s.items), [slots]);
  const totalNutrition = useMemo(() => calculateTotalNutrition(allItems), [allItems]);
  const selectedTarget = useMemo(() => targetGroups.find(g => g.id === targetGroupId), [targetGroups, targetGroupId]);
  const saveable = useMemo(() => {
    if (!selectedTarget) return false;
    return canSaveRacikan(allItems, selectedTarget.targets.calories.target, totalNutrition.calories);
  }, [allItems, selectedTarget, totalNutrition]);

  useEffect(() => {
    setTimeout(() => nameRef.current?.focus(), 400);
  }, []);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const item = event.active.data.current?.item as LaukItem;
    if (item) setActiveDrag(item);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveDrag(null);
    const { active, over } = event;
    if (!over) return;

    const item = active.data.current?.item as LaukItem;
    if (!item) return;

    const slotId = over.id as string;
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    if (slot.category !== 'Tambahan' && item.category !== slot.category) return;
    addItemToSlot(slotId, item);
  }, [slots, addItemToSlot]);

  const handleReset = () => {
    resetWorkspace();
    setShowResetModal(false);
  };

  const currentLevel = SCHOOL_LEVEL_OPTIONS.find(o => o.targetGroupId === targetGroupId);

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="h-screen bg-surface-muted overflow-hidden relative">

        {/* ──── Home Button (top-left corner) ──── */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 z-30 p-2.5 rounded-xl bg-white/80 backdrop-blur-sm border border-slate-200/60 text-slate-400 hover:text-brand-600 hover:bg-white hover:border-brand-200 shadow-sm hover:shadow-md transition-all"
          aria-label="Kembali ke beranda"
        >
          <Home className="w-5 h-5" />
        </button>

        {/* ──── Main Content: Center focus ──── */}
        <div className="h-full flex">
          {/* Drawer (slides from left) */}
          <Drawer />

          {/* Center Area */}
          <div className="flex-1 flex overflow-hidden">
            {/* Center Column: Ompreng + Bottom Action Bar */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Scrollable Ompreng Area */}
              <div className="flex-1 overflow-y-auto flex justify-center items-start">
                <div className="w-full max-w-2xl px-4 py-6 lg:py-8">

                  {/* Menu Name Input — large, centered */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-2 text-center mt-8"
                  >
                    <textarea
                      ref={nameRef as any}
                      rows={1}
                      placeholder="Nama menu MBG.."
                      value={menuName}
                      onChange={e => setMenuName(e.target.value.replace(/\n/g, ''))}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.currentTarget.blur();
                        }
                      }}
                      className="w-full text-center font-display font-bold text-3xl lg:text-4xl text-ink-DEFAULT bg-transparent focus:outline-none placeholder-slate-300 caret-brand-500 resize-none overflow-hidden h-[3.5rem] lg:h-[4.5rem] leading-[1.3] pb-2"
                      spellCheck={false}
                      id="menu-name-main"
                    />
                  </motion.div>

                  {/* School Level Selector — inline text style */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="flex items-center justify-center gap-1.5 mb-8 text-sm text-slate-400"
                  >
                    <span>Menu MBG untuk</span>
                    <div className="relative inline-flex">
                      <select
                        value={currentLevel?.value || 'sd'}
                        onChange={e => {
                          const opt = SCHOOL_LEVEL_OPTIONS.find(o => o.value === e.target.value);
                          if (opt) setTargetGroupId(opt.targetGroupId);
                        }}
                        className="appearance-none bg-transparent font-semibold text-brand-600 pr-5 pl-1 py-0.5 cursor-pointer focus:outline-none border-b border-brand-300/50 hover:border-brand-400 transition-colors"
                        id="target-group"
                      >
                        {SCHOOL_LEVEL_OPTIONS.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-400 pointer-events-none" />
                    </div>
                  </motion.div>

                  {/* ──── Ompreng Plate (main focus, big) ──── */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                  >
                    <Ompreng />
                  </motion.div>

                </div>
              </div>

              {/* ──── Floating Action Buttons (Bottom Center) ──── */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-40">
                {allItems.length > 0 && (
                  <button
                    onClick={() => setShowResetModal(true)}
                    className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 text-sm font-bold text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all"
                    id="btn-reset"
                  >
                    <Trash2 className="w-5 h-5" /> Buang
                  </button>
                )}
                
                <button
                  onClick={() => navigate('/result')}
                  disabled={!saveable}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all ${saveable
                    ? 'bg-brand-500 text-white hover:bg-brand-600 shadow-xl shadow-brand-500/30'
                    : 'bg-white text-slate-300 border border-slate-200 shadow-xl shadow-slate-200/50 cursor-not-allowed'
                    }`}
                  title={!saveable ? 'Min 1 karbo + 1 protein + 1 sayur, kalori ≥ 50% target' : 'Simpan dan lihat hasil'}
                  id="btn-save"
                >
                  Simpan <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Right - Nutrition Panel (desktop) */}
            <div className="hidden lg:block fixed top-0 right-0 h-full w-[280px] overflow-y-auto p-4 bg-white border-l border-slate-200 shadow-2xl z-40">
              <NutritionPanel />
            </div>
          </div>
        </div>

        {/* Mobile nutrition bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/90 backdrop-blur-sm px-4 py-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-ink-DEFAULT">🔥 {Math.round(totalNutrition.calories)} kcal</span>
              <span className="text-ink-soft">💪 {totalNutrition.protein.toFixed(1)}g</span>
            </div>
            <button onClick={() => navigate('/result')} disabled={!saveable}
              className={`btn-primary text-xs py-2 px-4 ${!saveable ? 'opacity-50' : ''}`}>
              <Save className="w-3.5 h-3.5" /> Simpan
            </button>
          </div>
        </div>

        {/* Reset confirmation modal */}
        <AnimatePresence>
          {showResetModal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <h3 className="font-display font-bold text-lg mb-2">Buang Racikan?</h3>
                <p className="text-sm text-ink-muted mb-6">Semua lauk yang sudah ditaruh di ompreng akan dibuang. Aksi ini tidak bisa dibatalkan.</p>
                <div className="flex gap-3">
                  <button onClick={() => setShowResetModal(false)} className="btn-ghost flex-1">Batal</button>
                  <button onClick={handleReset} className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors">
                    Ya, Buang
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drag overlay */}
        <DragOverlay dropAnimation={null}>
          {activeDrag && (
            <div className="lauk-card lauk-card-dragging drag-overlay w-[300px]">
              <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center text-lg">
                {CATEGORY_EMOJI[activeDrag.category]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{activeDrag.name}</p>
                <p className="text-xs text-ink-soft">{activeDrag.nutrition.calories} kcal</p>
              </div>
            </div>
          )}
        </DragOverlay>
      </div>
    </DndContext>
  );
}
