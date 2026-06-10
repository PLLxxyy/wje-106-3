import { describe, it, expect } from 'vitest';
import { MealType, MoodType } from '../constants/enums';
import type { DiaryEntry, FoodRecord } from '../types/diary';
import {
  calculateMoodBreakdown,
  calculateStats,
  emptyMoodBreakdown,
  getMoodsWithData,
  sumFoods,
} from './nutrition';

const createFood = (calories: number, protein = 0, fat = 0, carb = 0): FoodRecord => ({
  id: `food-${calories}-${Math.random()}`,
  name: '测试食物',
  portion: 1,
  unit: '份',
  calories,
  protein,
  fat,
  carb,
});

const createEntry = (
  date: string,
  mealType: MealType,
  mood: MoodType,
  foods: FoodRecord[],
): DiaryEntry => ({
  id: `entry-${date}-${mealType}-${mood}-${Math.random()}`,
  date,
  mealType,
  foods,
  mood,
  note: '',
  createdAt: new Date().toISOString(),
});

describe('nutrition - 情绪统计', () => {
  describe('emptyMoodBreakdown', () => {
    it('应该为每种心情初始化总热量、餐次数和平均热量为 0', () => {
      const result = emptyMoodBreakdown();
      (Object.keys(result) as MoodType[]).forEach((mood) => {
        expect(result[mood].totalCalories).toBe(0);
        expect(result[mood].count).toBe(0);
        expect(result[mood].avgCalories).toBe(0);
      });
    });
  });

  describe('sumFoods', () => {
    it('应该正确累加食物热量和营养', () => {
      const foods = [createFood(300), createFood(500)];
      const result = sumFoods(foods);
      expect(result.calories).toBe(800);
    });

    it('应该考虑食物份量', () => {
      const food = { ...createFood(300), portion: 2 };
      const result = sumFoods([food]);
      expect(result.calories).toBe(600);
    });
  });

  describe('calculateMoodBreakdown', () => {
    it('应该计算不同心情下的总热量、餐次数和平均热量', () => {
      const entries: DiaryEntry[] = [
        createEntry('2026-06-01', MealType.BREAKFAST, MoodType.GREAT, [createFood(400)]),
        createEntry('2026-06-01', MealType.LUNCH, MoodType.GREAT, [createFood(600)]),
        createEntry('2026-06-02', MealType.BREAKFAST, MoodType.GOOD, [createFood(350)]),
        createEntry('2026-06-02', MealType.DINNER, MoodType.BAD, [createFood(800)]),
        createEntry('2026-06-03', MealType.SNACK, MoodType.BAD, [createFood(200)]),
      ];

      const result = calculateMoodBreakdown(entries);

      expect(result[MoodType.GREAT].totalCalories).toBe(1000);
      expect(result[MoodType.GREAT].count).toBe(2);
      expect(result[MoodType.GREAT].avgCalories).toBe(500);

      expect(result[MoodType.GOOD].totalCalories).toBe(350);
      expect(result[MoodType.GOOD].count).toBe(1);
      expect(result[MoodType.GOOD].avgCalories).toBe(350);

      expect(result[MoodType.BAD].totalCalories).toBe(1000);
      expect(result[MoodType.BAD].count).toBe(2);
      expect(result[MoodType.BAD].avgCalories).toBe(500);
    });

    it('空数组应该返回全零的心情统计', () => {
      const result = calculateMoodBreakdown([]);
      (Object.keys(result) as MoodType[]).forEach((mood) => {
        expect(result[mood].totalCalories).toBe(0);
        expect(result[mood].count).toBe(0);
        expect(result[mood].avgCalories).toBe(0);
      });
    });

    it('考虑食物份量计算', () => {
      const entries: DiaryEntry[] = [
        createEntry('2026-06-01', MealType.BREAKFAST, MoodType.NORMAL, [
          { ...createFood(300), portion: 2 },
        ]),
      ];
      const result = calculateMoodBreakdown(entries);
      expect(result[MoodType.NORMAL].totalCalories).toBe(600);
      expect(result[MoodType.NORMAL].count).toBe(1);
      expect(result[MoodType.NORMAL].avgCalories).toBe(600);
    });
  });

  describe('getMoodsWithData', () => {
    it('应该只返回有记录的心情，无记录心情不会进入图表对比', () => {
      const moodBreakdown = emptyMoodBreakdown();
      moodBreakdown[MoodType.GREAT] = { totalCalories: 1000, count: 2, avgCalories: 500 };
      moodBreakdown[MoodType.BAD] = { totalCalories: 800, count: 1, avgCalories: 800 };

      const result = getMoodsWithData(moodBreakdown);

      expect(result).toContain(MoodType.GREAT);
      expect(result).toContain(MoodType.BAD);
      expect(result).not.toContain(MoodType.GOOD);
      expect(result).not.toContain(MoodType.NORMAL);
      expect(result).toHaveLength(2);
    });

    it('全部无记录时返回空数组', () => {
      const moodBreakdown = emptyMoodBreakdown();
      const result = getMoodsWithData(moodBreakdown);
      expect(result).toEqual([]);
    });
  });

  describe('calculateStats', () => {
    it('应该在时间范围内正确计算心情统计', () => {
      const entries: DiaryEntry[] = [
        createEntry('2026-06-01', MealType.BREAKFAST, MoodType.GREAT, [createFood(400)]),
        createEntry('2026-06-02', MealType.LUNCH, MoodType.GOOD, [createFood(600)]),
        createEntry('2026-06-03', MealType.DINNER, MoodType.BAD, [createFood(800)]),
        createEntry('2026-05-30', MealType.BREAKFAST, MoodType.NORMAL, [createFood(300)]),
      ];

      const result = calculateStats(entries, '2026-06-01', '2026-06-03');

      expect(result.moodBreakdown[MoodType.GREAT].totalCalories).toBe(400);
      expect(result.moodBreakdown[MoodType.GREAT].count).toBe(1);
      expect(result.moodBreakdown[MoodType.GREAT].avgCalories).toBe(400);

      expect(result.moodBreakdown[MoodType.GOOD].totalCalories).toBe(600);
      expect(result.moodBreakdown[MoodType.GOOD].count).toBe(1);
      expect(result.moodBreakdown[MoodType.GOOD].avgCalories).toBe(600);

      expect(result.moodBreakdown[MoodType.BAD].totalCalories).toBe(800);
      expect(result.moodBreakdown[MoodType.BAD].count).toBe(1);
      expect(result.moodBreakdown[MoodType.BAD].avgCalories).toBe(800);

      expect(result.moodBreakdown[MoodType.NORMAL].totalCalories).toBe(0);
      expect(result.moodBreakdown[MoodType.NORMAL].count).toBe(0);
      expect(result.moodBreakdown[MoodType.NORMAL].avgCalories).toBe(0);
    });

    it('无记录心情不应出现在图表对比数据中', () => {
      const entries: DiaryEntry[] = [
        createEntry('2026-06-01', MealType.BREAKFAST, MoodType.GREAT, [createFood(500)]),
      ];

      const result = calculateStats(entries, '2026-06-01', '2026-06-01');
      const moodsWithData = getMoodsWithData(result.moodBreakdown);

      expect(moodsWithData).toEqual([MoodType.GREAT]);
      expect(result.moodBreakdown[MoodType.GOOD].count).toBe(0);
      expect(result.moodBreakdown[MoodType.NORMAL].count).toBe(0);
      expect(result.moodBreakdown[MoodType.BAD].count).toBe(0);
    });

    it('正确验证情绪不好时吃得更多', () => {
      const entries: DiaryEntry[] = [
        createEntry('2026-06-01', MealType.BREAKFAST, MoodType.GREAT, [createFood(300)]),
        createEntry('2026-06-01', MealType.LUNCH, MoodType.GREAT, [createFood(500)]),
        createEntry('2026-06-02', MealType.BREAKFAST, MoodType.BAD, [createFood(600)]),
        createEntry('2026-06-02', MealType.LUNCH, MoodType.BAD, [createFood(900)]),
        createEntry('2026-06-02', MealType.DINNER, MoodType.BAD, [createFood(800)]),
      ];

      const result = calculateStats(entries, '2026-06-01', '2026-06-02');

      const greatAvg = result.moodBreakdown[MoodType.GREAT].avgCalories;
      const badAvg = result.moodBreakdown[MoodType.BAD].avgCalories;

      expect(greatAvg).toBe(400);
      expect(badAvg).toBeCloseTo(766.67, 0);
      expect(badAvg).toBeGreaterThan(greatAvg);
    });
  });
});
