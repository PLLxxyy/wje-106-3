import type { MealType, MoodType } from './enums';

export interface DailyBreakdown {
  date: string;
  calories: number;
  protein: number;
  fat: number;
  carb: number;
}

export interface MoodBreakdown {
  totalCalories: number;
  count: number;
  avgCalories: number;
}

export interface NutritionStats {
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarb: number;
  dailyBreakdown: DailyBreakdown[];
  mealBreakdown: Record<MealType, number>;
  moodBreakdown: Record<MoodType, MoodBreakdown>;
}
