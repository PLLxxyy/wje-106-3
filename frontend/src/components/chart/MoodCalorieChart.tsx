import type { Plugin } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { MOOD_EMOJI, MOOD_LABEL, type MoodType } from '../../constants/enums';
import { CHART_HEIGHT } from '../../constants/mealDefaults';
import { useChartTheme } from '../../hooks/useChartTheme';
import type { MoodBreakdown } from '../../types/chart';
import { commonChartOptions } from '../../utils/chartConfig';
import { getMoodsWithData } from '../../utils/nutrition';
import { EmptyState } from '../common/EmptyState';

interface MoodCalorieChartProps {
  data: Record<MoodType, MoodBreakdown>;
}

const createValuePlugin = (color: string): Plugin<'bar'> => ({
  id: 'moodBarValueLabel',
  afterDatasetsDraw: (chart) => {
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const values = dataset.data as number[];
      chart.getDatasetMeta(datasetIndex).data.forEach((bar, index) => {
        chart.ctx.save();
        chart.ctx.fillStyle = color;
        chart.ctx.font = '600 12px serif';
        chart.ctx.textAlign = 'center';
        chart.ctx.fillText(`${Math.round(values[index])}`, bar.x, bar.y - 8);
        chart.ctx.restore();
      });
    });
  },
});

export const MoodCalorieChart = ({ data }: MoodCalorieChartProps) => {
  const theme = useChartTheme();
  const moodsWithData = getMoodsWithData(data);

  if (moodsWithData.length === 0) {
    return (
      <div style={{ height: CHART_HEIGHT }}>
        <EmptyState message="当前范围内还没有心情记录数据。" />
      </div>
    );
  }

  const chartData = {
    labels: moodsWithData.map((mood) => `${MOOD_EMOJI[mood]} ${MOOD_LABEL[mood]}`),
    datasets: [
      {
        label: '平均热量（千卡）',
        data: moodsWithData.map((mood) => Math.round(data[mood].avgCalories)),
        backgroundColor: theme.palette,
        borderRadius: 8,
      },
      {
        label: '餐次数',
        data: moodsWithData.map((mood) => data[mood].count),
        backgroundColor: theme.palette.map((c) => `${c}66`),
        borderRadius: 8,
      },
    ],
  };

  return (
    <div style={{ height: CHART_HEIGHT }}>
      <Bar data={chartData} options={commonChartOptions<'bar'>(theme)} plugins={[createValuePlugin(theme.textColor)]} />
    </div>
  );
};
