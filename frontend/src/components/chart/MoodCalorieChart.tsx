import type { Plugin } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { MOOD_EMOJI, MOOD_LABEL, MOOD_TYPES, type MoodType } from '../../constants/enums';
import { CHART_HEIGHT } from '../../constants/mealDefaults';
import { useChartTheme } from '../../hooks/useChartTheme';
import type { MoodBreakdown } from '../../types/chart';
import { commonChartOptions } from '../../utils/chartConfig';

interface MoodCalorieChartProps {
  data: Record<MoodType, MoodBreakdown>;
}

const createValuePlugin = (color: string): Plugin<'bar'> => ({
  id: 'moodBarValueLabel',
  afterDatasetsDraw: (chart) => {
    const values = chart.data.datasets[0].data as number[];
    chart.getDatasetMeta(0).data.forEach((bar, index) => {
      chart.ctx.save();
      chart.ctx.fillStyle = color;
      chart.ctx.font = '600 12px serif';
      chart.ctx.textAlign = 'center';
      chart.ctx.fillText(`${Math.round(values[index])}`, bar.x, bar.y - 8);
      chart.ctx.restore();
    });
  },
});

export const MoodCalorieChart = ({ data }: MoodCalorieChartProps) => {
  const theme = useChartTheme();
  const chartData = {
    labels: MOOD_TYPES.map((mood) => `${MOOD_EMOJI[mood]} ${MOOD_LABEL[mood]}`),
    datasets: [
      {
        label: '平均热量',
        data: MOOD_TYPES.map((mood) => Math.round(data[mood].avgCalories)),
        backgroundColor: theme.palette,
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
