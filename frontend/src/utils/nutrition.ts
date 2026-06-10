import { MEAL_TYPES, MOOD_TYPES, type MealType, type MoodType } from '../constants/enums';
import { EMPTY_TOTAL } from '../constants/mealDefaults';
import type { DiaryEntry, FoodRecord } from '../types/diary';
import type { FoodItem } from '../types/food';
import type { MoodBreakdown, NutritionStats } from '../types/chart';
import { getDateRange } from './dateUtils';
import { createId } from './id';

export const sumFoods = (foods: FoodRecord[]) =>
  foods.reduce(
    (acc, food) => ({
      calories: acc.calories + food.calories * food.portion,
      protein: acc.protein + food.protein * food.portion,
      fat: acc.fat + food.fat * food.portion,
      carb: acc.carb + food.carb * food.portion,
    }),
    { calories: EMPTY_TOTAL, protein: EMPTY_TOTAL, fat: EMPTY_TOTAL, carb: EMPTY_TOTAL },
  );

export const entryCalories = (entry: DiaryEntry) => sumFoods(entry.foods).calories;

export const createFoodRecord = (item: FoodItem, portion = 1): FoodRecord => ({
  id: createId(),
  name: item.name,
  portion,
  unit: item.defaultUnit,
  calories: item.caloriesPerPortion,
  protein: item.proteinPerPortion,
  fat: item.fatPerPortion,
  carb: item.carbPerPortion,
});

export const emptyMealBreakdown = () =>
  MEAL_TYPES.reduce(
    (acc, meal) => ({ ...acc, [meal]: EMPTY_TOTAL }),
    {} as Record<MealType, number>,
  );

export const emptyMoodBreakdown = (): Record<MoodType, MoodBreakdown> =>
  MOOD_TYPES.reduce(
    (acc, mood) => ({ ...acc, [mood]: { totalCalories: EMPTY_TOTAL, count: 0, avgCalories: EMPTY_TOTAL } }),
    {} as Record<MoodType, MoodBreakdown>,
  );

export const calculateMoodBreakdown = (entries: DiaryEntry[]): Record<MoodType, MoodBreakdown> => {
  const moodBreakdown = emptyMoodBreakdown();
  entries.forEach((entry) => {
    const calories = entryCalories(entry);
    moodBreakdown[entry.mood].totalCalories += calories;
    moodBreakdown[entry.mood].count += 1;
  });
  MOOD_TYPES.forEach((mood) => {
    const data = moodBreakdown[mood];
    data.avgCalories = data.count > 0 ? data.totalCalories / data.count : EMPTY_TOTAL;
  });
  return moodBreakdown;
};

export const getMoodsWithData = (moodBreakdown: Record<MoodType, MoodBreakdown>): MoodType[] =>
  MOOD_TYPES.filter((mood) => moodBreakdown[mood].count > 0);

export const calculateStats = (
  entries: DiaryEntry[],
  start: string,
  end: string,
): NutritionStats => {
  const dates = getDateRange(start, end);
  const rangeEntries = entries.filter((entry) => entry.date >= start && entry.date <= end);
  const mealBreakdown = emptyMealBreakdown();
  const moodBreakdown = calculateMoodBreakdown(rangeEntries);
  const dailyBreakdown = dates.map((date) => {
    const dayEntries = rangeEntries.filter((entry) => entry.date === date);
    const dayTotals = dayEntries.reduce(
      (acc, entry) => {
        const totals = sumFoods(entry.foods);
        mealBreakdown[entry.mealType] += totals.calories;
        return {
          calories: acc.calories + totals.calories,
          protein: acc.protein + totals.protein,
          fat: acc.fat + totals.fat,
          carb: acc.carb + totals.carb,
        };
      },
      { calories: EMPTY_TOTAL, protein: EMPTY_TOTAL, fat: EMPTY_TOTAL, carb: EMPTY_TOTAL },
    );
    return { date, ...dayTotals };
  });

  return dailyBreakdown.reduce(
    (acc, day) => ({
      totalCalories: acc.totalCalories + day.calories,
      totalProtein: acc.totalProtein + day.protein,
      totalFat: acc.totalFat + day.fat,
      totalCarb: acc.totalCarb + day.carb,
      dailyBreakdown,
      mealBreakdown,
      moodBreakdown,
    }),
    {
      totalCalories: EMPTY_TOTAL,
      totalProtein: EMPTY_TOTAL,
      totalFat: EMPTY_TOTAL,
      totalCarb: EMPTY_TOTAL,
      dailyBreakdown,
      mealBreakdown,
      moodBreakdown,
    },
  );
};
