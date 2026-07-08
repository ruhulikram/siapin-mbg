export interface Nutrition {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sodium: number;
}

export interface LaukItem {
  id: string;
  name: string;
  name_en: string;
  category: Category;
  subcategory: string;
  region: string;
  image_url: string;
  serving_size: string;
  serving_grams: number;
  nutrition: Nutrition;
  tags: string[];
  allergens: string[];
  price_estimate: number;
  fun_fact: string;
}

export type Category = 'Karbohidrat' | 'Protein' | 'Sayur' | 'Buah' | 'Tambahan';

export interface NutritionTarget {
  target: number;
  min: number;
  max: number;
}

export interface NutritionTargetGroup {
  id: string;
  label: string;
  akg_harian_kcal: number;
  targets: {
    calories: NutritionTarget;
    protein: NutritionTarget;
    fat: NutritionTarget;
    carbs: NutritionTarget;
    fiber: NutritionTarget;
    sodium: NutritionTarget;
  };
}

export interface MBGPreset {
  id: string;
  name: string;
  description: string;
  tagline: string;
  target_group: string;
  items: string[];
  total_nutrition: Nutrition;
  total_price: number;
}

export type NutritionStatus = 'kurang' | 'mendekati' | 'tepat' | 'berlebih' | 'sangat-berlebih';

export interface OmprengSlot {
  id: string;
  category: Category;
  label: string;
  items: LaukItem[];
  maxItems: number;
}

export interface RacikanState {
  name: string;
  targetGroupId: string;
  slots: OmprengSlot[];
  createdAt: string;
}
