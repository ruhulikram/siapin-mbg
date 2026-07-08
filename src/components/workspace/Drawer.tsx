import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, GripVertical, Info, BookOpen, ChevronLeft } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';
import { useAppStore } from '../../store/omprengStore';
import { CATEGORY_COLORS, CATEGORY_EMOJI } from '../../lib/constants';
import type { LaukItem, Category } from '../../types';

function DraggableLaukCard({ item, isPlaced }: { item: LaukItem; isPlaced?: boolean }) {
  const [showTip, setShowTip] = useState(false);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id, data: { item }, disabled: isPlaced,
  });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: isDragging ? 100 : undefined } : undefined;
  const c = CATEGORY_COLORS[item.category];

  return (
    <motion.div ref={setNodeRef} style={style} {...listeners} {...attributes} layout
      initial={{ opacity: 0, x: -20 }} animate={{ opacity: isPlaced ? 0.5 : 1, x: 0 }}
      className={`lauk-card ${isDragging ? 'lauk-card-dragging' : ''} ${isPlaced ? 'opacity-50 cursor-not-allowed' : ''}`}
      onMouseEnter={() => setShowTip(true)} onMouseLeave={() => setShowTip(false)}>
      {!isPlaced && <GripVertical className="w-4 h-4 text-ink-soft flex-shrink-0" />}
      <div className={`w-10 h-10 rounded-lg ${c.light} flex items-center justify-center flex-shrink-0 text-lg`}>
        {CATEGORY_EMOJI[item.category]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-ink-DEFAULT truncate">{item.name}</p>
        <p className="text-xs text-ink-soft truncate">{item.serving_size}</p>
      </div>
      <div className="flex-shrink-0 text-right">
        <p className="text-xs font-mono font-semibold text-ink-DEFAULT">{item.nutrition.calories}</p>
        <p className="text-[10px] text-ink-soft">kcal</p>
      </div>
      <AnimatePresence>
        {showTip && item.fun_fact && !isDragging && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute z-50 bottom-full left-0 right-0 mb-2 p-3 rounded-xl bg-slate-800 text-white text-xs shadow-xl">
            <Info className="w-3 h-3 inline mr-1 text-brand-400" />{item.fun_fact}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const CATS: (Category | 'all')[] = ['all', 'Karbohidrat', 'Protein', 'Sayur', 'Buah', 'Tambahan'];
const CAT_LABELS: Record<string, string> = { all: 'Semua', Karbohidrat: '🍚 Karbo', Protein: '🍗 Protein', Sayur: '🥬 Sayur', Buah: '🍎 Buah', Tambahan: '🥛 Tambahan' };

export default function Drawer() {
  const catalog = useAppStore(s => s.catalog);
  const slots = useAppStore(s => s.slots);
  const drawerOpen = useAppStore(s => s.drawerOpen);
  const setDrawerOpen = useAppStore(s => s.setDrawerOpen);
  const toggleDrawer = useAppStore(s => s.toggleDrawer);
  const [search, setSearch] = useState('');
  const [selCat, setSelCat] = useState<Category | 'all'>('all');
  const [selRegion, setSelRegion] = useState('all');

  const placedIds = useMemo(() => new Set(slots.flatMap(s => s.items.map(i => i.id))), [slots]);
  const filtered = useMemo(() => catalog.filter(item => {
    const q = search.toLowerCase();
    return (!q || item.name.toLowerCase().includes(q) || item.name_en.toLowerCase().includes(q))
      && (selCat === 'all' || item.category === selCat)
      && (selRegion === 'all' || item.region === selRegion);
  }), [catalog, search, selCat, selRegion]);

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {drawerOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="drawer-overlay lg:hidden" onClick={() => setDrawerOpen(false)} />}
      </AnimatePresence>

      {/* Toggle tab (visible when drawer is CLOSED) */}
      <AnimatePresence>
        {!drawerOpen && (
          <motion.button
            initial={{ x: -60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -60, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
            onClick={() => toggleDrawer()}
            className="fixed left-0 top-1/2 -translate-y-1/2 z-30 flex items-center gap-2 pl-3 pr-4 py-3 rounded-r-2xl bg-white border border-l-0 border-slate-200 shadow-lg hover:shadow-xl hover:bg-brand-50 transition-all group"
            id="btn-drawer"
          >
            <BookOpen className="w-5 h-5 text-brand-500 group-hover:scale-110 transition-transform" />
            <div className="flex flex-col items-start">
              <span className="text-xs font-bold text-ink-DEFAULT leading-tight">Dapur MBG</span>
              <span className="text-[10px] text-brand-500 font-mono">{catalog.length} lauk</span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Drawer panel */}
      <aside
        className={`fixed z-50 bg-white flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
          bottom-0 left-0 right-0 w-full h-[55vh] rounded-t-[2rem] border-t border-slate-200
          lg:top-0 lg:bottom-auto lg:h-full lg:w-[310px] lg:rounded-none lg:border-t-0 lg:border-r
          ${drawerOpen 
            ? 'translate-y-0 lg:translate-x-0' 
            : 'translate-y-[100%] lg:translate-y-0 lg:-translate-x-[100%]'
          }
        `}
      >
            {/* Header */}
            <div className="p-4 border-b border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-brand-500" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-base leading-tight">Dapur MBG</h2>
                    <span className="text-[10px] text-ink-soft">{placedIds.size} dipilih · {filtered.length} tersedia</span>
                  </div>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
                  aria-label="Tutup katalog"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
                <input type="text" placeholder="Cari lauk..." value={search} onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" id="search-lauk" />
                {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-ink-soft" /></button>}
              </div>

              {/* Category Tabs */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {CATS.map(c => (
                  <button key={c} onClick={() => setSelCat(c)} className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${selCat === c ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-100 text-ink-muted hover:bg-slate-200'}`}>
                    {CAT_LABELS[c]}
                  </button>
                ))}
              </div>

              {/* Region filter */}
              <div className="flex gap-1.5 mt-2">
                {['all', 'Indonesia', 'Dunia'].map(r => (
                  <button key={r} onClick={() => setSelRegion(r)} className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${selRegion === r ? 'bg-slate-800 text-white' : 'bg-slate-50 text-ink-soft hover:bg-slate-100'}`}>
                    {r === 'all' ? '🌏 Semua' : r === 'Indonesia' ? '🇮🇩 Indonesia' : '🌍 Dunia'}
                  </button>
                ))}
              </div>
            </div>

            {/* Lauk List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
              {filtered.length === 0 ? (
                <div className="text-center py-12 text-ink-soft"><p className="text-lg mb-1">🔍</p><p className="text-sm">Tidak ditemukan</p></div>
              ) : filtered.map(item => <DraggableLaukCard key={item.id} item={item} isPlaced={placedIds.has(item.id)} />)}
            </div>

            {/* Footer hint */}
            <div className="p-3 border-t border-slate-100 bg-slate-50">
              <p className="text-xs text-ink-soft text-center">Drag item ke ompreng 🍽️</p>
            </div>
      </aside>
    </>
  );
}
