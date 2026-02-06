import moment from 'moment';

import { GLOBAL_THEME_COLOR } from '@/constants';
import { useTimeTrackerStatistics } from '@/hooks/useTimeTrackerStatistics';
import { getAllDatesOfMonth, renderTime } from '@/utils';

const annualLineChart = (totalTimeList: number[], timeCategories: string[]) => ({
  series: [
    {
      name: 'Total time',
      data: totalTimeList,
      offsetY: 0,
    },
  ],

  options: {
    chart: {
      width: '100%',
      height: 350,
      type: 'area',
      toolbar: {
        show: false,
      },
    },

    legend: {
      show: false,
    },

    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
    },

    yaxis: {
      labels: {
        style: {
          fontSize: '0px',
          fontWeight: 600,
          colors: ['#8c8c8c'],
        },
      },
    },
    colors: [GLOBAL_THEME_COLOR.$highlight_color],
    xaxis: {
      labels: {
        style: {
          fontSize: '14px',
          fontWeight: 600,
          colors: [
            '#8c8c8c',
            '#8c8c8c',
            '#8c8c8c',
            '#8c8c8c',
            '#8c8c8c',
            '#8c8c8c',
            '#8c8c8c',
            '#8c8c8c',
            '#8c8c8c',
          ],
        },
      },
      categories: timeCategories,
    },

    tooltip: {
      y: {
        formatter: function (val: any) {
          return renderTime(val);
        },
      },
    },
  },
});

export const useTimelessSessionsLineChart = () => {
  const { totalTimeListByMonth } = useTimeTrackerStatistics();
  return {
    config: annualLineChart(
      totalTimeListByMonth,
      getAllDatesOfMonth(new Date().getFullYear(), new Date().getMonth()).map(date =>
        moment(date).format('DD')
      )
    ) as any,
  };
};
