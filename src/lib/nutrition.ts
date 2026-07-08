import type { Nutrition, NutritionStatus, NutritionTargetGroup, LaukItem } from '../types';

export function calculateTotalNutrition(items: LaukItem[]): Nutrition {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.nutrition.calories,
      protein: acc.protein + item.nutrition.protein,
      fat: acc.fat + item.nutrition.fat,
      carbs: acc.carbs + item.nutrition.carbs,
      fiber: acc.fiber + (item.nutrition.fiber ?? 0),
      sodium: acc.sodium + (item.nutrition.sodium ?? 0),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0, fiber: 0, sodium: 0 }
  );
}

export function getNutritionStatus(actual: number, target: number): NutritionStatus {
  if (target === 0) return 'tepat';
  const pct = (actual / target) * 100;
  if (pct < 50) return 'kurang';
  if (pct < 90) return 'mendekati';
  if (pct <= 110) return 'tepat';
  if (pct <= 130) return 'berlebih';
  return 'sangat-berlebih';
}

export function getPercentage(actual: number, target: number): number {
  if (target === 0) return 0;
  return Math.round((actual / target) * 100);
}

export function canSaveRacikan(items: LaukItem[], caloriesTarget: number, totalCalories: number): boolean {
  const hasKarbo = items.some(i => i.category === 'Karbohidrat');
  const hasProtein = items.some(i => i.category === 'Protein');
  const hasSayur = items.some(i => i.category === 'Sayur');
  return hasKarbo && hasProtein && hasSayur && totalCalories >= caloriesTarget * 0.5;
}

export function calculateTotalPrice(items: LaukItem[]): number {
  return items.reduce((acc, item) => acc + item.price_estimate, 0);
}

export function formatRupiah(num: number): string {
  return 'Rp ' + num.toLocaleString('id-ID');
}
