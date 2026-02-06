import React from 'react';
import ReactApexChart from 'react-apexcharts';

import { MinusOutlined } from '@ant-design/icons';
import { Typography } from 'antd';
import moment from 'moment';

import { GLOBAL_THEME_COLOR } from '@/constants';
import { useTimeTrackerStatistics } from '@/hooks/useTimeTrackerStatistics';
import { renderTime } from '@/utils';

import { useTimelessSessionsLineChart } from './config';

function TimelessSessionsLineChart() {
  const { totalTimeOfMonth } = useTimeTrackerStatistics();
  const { config } = useTimelessSessionsLineChart();
  const { Title } = Typography;
  return (
    <React.Fragment>
      <div className="linechart">
        <div>
          <Title level={5}>
            Total time of {moment(new Date()).format('MMMM')}:{' '}
            <span style={{ color: GLOBAL_THEME_COLOR.$success_color }}>
              {renderTime(totalTimeOfMonth)}
            </span>
          </Title>
        </div>
        <div className="linechart-legend">
          <ul>
            <li>
              {<MinusOutlined />} {'Total time per day'}
            </li>
          </ul>
        </div>
      </div>
      <ReactApexChart
        className="full-width"
        options={config.options}
        series={config.series}
        type="area"
        height={350}
        width={'100%'}
      />
    </React.Fragment>
  );
}

export default TimelessSessionsLineChart;
