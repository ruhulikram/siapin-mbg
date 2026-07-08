import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { LaukItem, Category, OmprengSlot, NutritionTargetGroup, MBGPreset } from '../types';
import { DEFAULT_SLOTS } from '../lib/constants';

interface AppState {
  // Catalog
  catalog: LaukItem[];
  presets: MBGPreset[];
  targetGroups: NutritionTargetGroup[];
  catalogLoaded: boolean;

  // Workspace
  menuName: string;
  targetGroupId: string;
  slots: OmprengSlot[];
  drawerOpen: boolean;

  // Actions
  setCatalog: (items: LaukItem[]) => void;
  setPresets: (presets: MBGPreset[]) => void;
  setTargetGroups: (groups: NutritionTargetGroup[]) => void;
  setMenuName: (name: string) => void;
  setTargetGroupId: (id: string) => void;
  setDrawerOpen: (open: boolean) => void;
  toggleDrawer: () => void;
  addItemToSlot: (slotId: string, item: LaukItem) => boolean;
  removeItemFromSlot: (slotId: string, itemId: string) => void;
  resetWorkspace: () => void;
  loadPreset: (preset: MBGPreset) => void;
  getAllItems: () => LaukItem[];
  getSelectedTarget: () => NutritionTargetGroup | undefined;
}

const STORAGE_KEY = 'siapimbg:racikan-aktif';

function loadSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        menuName: parsed.menuName || '',
        targetGroupId: parsed.targetGroupId || 'sd_putra_10_12',
        slots: parsed.slots || DEFAULT_SLOTS.map(s => ({ ...s, items: [] })),
      };
    }
  } catch (e) {
    // ignore
  }
  return null;
}

const savedState = loadSavedState();

export const useAppStore = create<AppState>()(
  immer((set, get) => ({
    catalog: [],
    presets: [],
    targetGroups: [],
    catalogLoaded: false,

    menuName: savedState?.menuName || '',
    targetGroupId: savedState?.targetGroupId || 'sd_putra_10_12',
    slots: savedState?.slots || DEFAULT_SLOTS.map(s => ({ ...s, items: [] })),
    drawerOpen: false,

    setCatalog: (items) => set((state) => {
      state.catalog = items;
      state.catalogLoaded = true;
      // Re-hydrate saved slots with full item data
      if (savedState?.slots) {
        state.slots = savedState.slots.map((slot: OmprengSlot) => ({
          ...slot,
          items: slot.items.map((savedItem: LaukItem) => {
            const fullItem = items.find(i => i.id === savedItem.id);
            return fullItem || savedItem;
          }),
        }));
      }
    }),
    setPresets: (presets) => set((state) => { state.presets = presets; }),
    setTargetGroups: (groups) => set((state) => { state.targetGroups = groups; }),
    setMenuName: (name) => set((state) => {
      state.menuName = name;
      saveToLocalStorage(get);
    }),
    setTargetGroupId: (id) => set((state) => {
      state.targetGroupId = id;
      saveToLocalStorage(get);
    }),
    setDrawerOpen: (open) => set((state) => { state.drawerOpen = open; }),
    toggleDrawer: () => set((state) => { state.drawerOpen = !state.drawerOpen; }),

    addItemToSlot: (slotId, item) => {
      const state = get();
      const slot = state.slots.find(s => s.id === slotId);
      if (!slot) return false;
      if (slot.items.length >= slot.maxItems) return false;
      // Check if item already exists in any slot
      const alreadyPlaced = state.slots.some(s => s.items.some(i => i.id === item.id));
      if (alreadyPlaced) return false;

      set((draft) => {
        const targetSlot = draft.slots.find(s => s.id === slotId);
        if (targetSlot) {
          targetSlot.items.push(item);
        }
      });
      setTimeout(() => saveToLocalStorage(get), 0);
      return true;
    },

    removeItemFromSlot: (slotId, itemId) => {
      set((draft) => {
        const slot = draft.slots.find(s => s.id === slotId);
        if (slot) {
          slot.items = slot.items.filter(i => i.id !== itemId);
        }
      });
      setTimeout(() => saveToLocalStorage(get), 0);
    },

    resetWorkspace: () => {
      set((state) => {
        state.menuName = '';
        state.slots = DEFAULT_SLOTS.map(s => ({ ...s, items: [] }));
      });
      localStorage.removeItem(STORAGE_KEY);
    },

    loadPreset: (preset) => {
      const catalog = get().catalog;
      set((state) => {
        state.menuName = preset.name;
        state.slots = DEFAULT_SLOTS.map(s => ({ ...s, items: [] }));

        preset.items.forEach(itemId => {
          const item = catalog.find(i => i.id === itemId);
          if (item) {
            const slot = state.slots.find(s => s.category === item.category);
            if (slot && slot.items.length < slot.maxItems) {
              slot.items.push(item);
            }
          }
        });
      });
      setTimeout(() => saveToLocalStorage(get), 0);
    },

    getAllItems: () => {
      return get().slots.flatMap(s => s.items);
    },

    getSelectedTarget: () => {
      const state = get();
      return state.targetGroups.find(g => g.id === state.targetGroupId);
    },
  }))
);

function saveToLocalStorage(get: () => AppState) {
  try {
    const state = get();
    const saveData = {
      menuName: state.menuName,
      targetGroupId: state.targetGroupId,
      slots: state.slots.map(s => ({
        ...s,
        items: s.items.map(i => ({ id: i.id, name: i.name, category: i.category, nutrition: i.nutrition, price_estimate: i.price_estimate, serving_size: i.serving_size, image_url: i.image_url, name_en: i.name_en, subcategory: i.subcategory, region: i.region, serving_grams: i.serving_grams, tags: i.tags, allergens: i.allergens, fun_fact: i.fun_fact })),
      })),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
  } catch (e) {
    // quota exceeded or other error
  }
}
