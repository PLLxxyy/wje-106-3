import { useMemo, useState } from 'react';
import { CalorieTrend } from '../components/chart/CalorieTrend';
import { MealBarChart } from '../components/chart/MealBarChart';
import { MoodCalorieChart } from '../components/chart/MoodCalorieChart';
import { NutrientPie } from '../components/chart/NutrientPie';
import { EmptyState } from '../components/common/EmptyState';
import { MOOD_EMOJI, MOOD_LABEL } from '../constants/enums';
import { RANGE_OPTIONS } from '../constants/ui';
import { useNutritionStats } from '../hooks/useNutritionStats';
import { getMonthRange, getWeekRange } from '../utils/dateUtils';
import { getMoodsWithData } from '../utils/nutrition';

type RangeValue = (typeof RANGE_OPTIONS)[number]['value'];

export const Statistics = () => {
  const [rangeValue, setRangeValue] = useState<RangeValue>('week');
  const range = useMemo(() => (rangeValue === 'week' ? getWeekRange() : getMonthRange()), [rangeValue]);
  const stats = useNutritionStats(range.start, range.end);
  const hasData = stats.totalCalories > 0;
  const moodsWithData = getMoodsWithData(stats.moodBreakdown);
  const hasMoodData = moodsWithData.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-stone-500 dark:text-stone-400">统计分析</p>
          <h1 className="text-3xl font-semibold text-stone-950 dark:text-stone-100">看见饮食趋势</h1>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-1 dark:border-stone-700 dark:bg-stone-900">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRangeValue(option.value)}
              className={`rounded-md px-4 py-2 text-sm ${
                rangeValue === option.value ? 'bg-tea text-white' : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {!hasData ? (
        <EmptyState message="当前范围内还没有统计数据。" />
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-2xl border border-stone-200 bg-white/85 p-5 shadow-soft dark:border-stone-700 dark:bg-stone-900/80 xl:col-span-2">
            <h2 className="mb-4 text-xl font-semibold text-stone-900 dark:text-stone-100">热量摄入趋势</h2>
            <CalorieTrend data={stats.dailyBreakdown} />
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white/85 p-5 shadow-soft dark:border-stone-700 dark:bg-stone-900/80">
            <h2 className="mb-4 text-xl font-semibold text-stone-900 dark:text-stone-100">三大营养素占比</h2>
            <NutrientPie protein={stats.totalProtein} fat={stats.totalFat} carb={stats.totalCarb} />
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white/85 p-5 shadow-soft dark:border-stone-700 dark:bg-stone-900/80">
            <h2 className="mb-4 text-xl font-semibold text-stone-900 dark:text-stone-100">餐次热量分布</h2>
            <MealBarChart data={stats.mealBreakdown} />
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white/85 p-5 shadow-soft dark:border-stone-700 dark:bg-stone-900/80 xl:col-span-2">
            <h2 className="mb-4 text-xl font-semibold text-stone-900 dark:text-stone-100">情绪与热量对照</h2>
            <p className="mb-4 text-sm text-stone-500 dark:text-stone-400">
              看看不同心情下平均每餐摄入的热量，了解情绪如何影响你的饮食选择
            </p>
            {hasMoodData ? (
              <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {moodsWithData.map((mood) => (
                  <div
                    key={mood}
                    className="rounded-xl border border-stone-200 bg-white/80 p-4 dark:border-stone-700 dark:bg-stone-800/80"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{MOOD_EMOJI[mood]}</span>
                      <span className="font-medium text-stone-900 dark:text-stone-100">{MOOD_LABEL[mood]}</span>
                    </div>
                    <div className="mt-3 space-y-1 text-sm">
                      <p className="text-stone-500 dark:text-stone-400">
                        餐次：<span className="font-semibold text-stone-900 dark:text-stone-100">{stats.moodBreakdown[mood].count} 次</span>
                      </p>
                      <p className="text-stone-500 dark:text-stone-400">
                        总热量：<span className="font-semibold text-stone-900 dark:text-stone-100">{Math.round(stats.moodBreakdown[mood].totalCalories)} 千卡</span>
                      </p>
                      <p className="text-stone-500 dark:text-stone-400">
                        平均：<span className="font-semibold text-tea dark:text-emerald-300">{Math.round(stats.moodBreakdown[mood].avgCalories)} 千卡/餐</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            <MoodCalorieChart data={stats.moodBreakdown} />
          </section>
        </div>
      )}
    </div>
  );
};
