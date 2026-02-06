import React, { useMemo } from 'react';
import { TbActivity } from 'react-icons/tb';

import { ClockCircleOutlined } from '@ant-design/icons';
import { Col, Row } from 'antd';
import moment from 'moment';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { useBreakpoint, useTimeMachineContext } from '@/hooks';
import { renderTime, unixToDate } from '@/utils';
import { getMostCrazyTimeSpan, getSessionAverageTime } from '@/utils/time-tracker.util';

type Props = any;

const TimeTrackerTabStatisticsSection = (props: Props) => {
  const { isTablet } = useBreakpoint();
  const { sessionDate, realtimeUrlHostTimeTrack, rawTrackedTabs } = useTimeMachineContext();
  const timeRange = useMemo(
    () => getMostCrazyTimeSpan(unixToDate(sessionDate), rawTrackedTabs),
    [sessionDate, rawTrackedTabs]
  );
  return (
    <Row style={{ marginTop: 10 }} gutter={10}>
      <Col span={isTablet ? 24 : 12}>
        <div
          style={{
            ...MIDDLE_STYLE,
            justifyContent: 'space-between',
            padding: '15px 20px',
            backgroundColor: GLOBAL_THEME_COLOR.$primary_color,
            border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
            borderRadius: 10,
          }}>
          <div style={{ float: 'left' }}>
            <h4 style={{ margin: 0 }}>
              <ClockCircleOutlined /> Average Browsing Time
            </h4>
          </div>
          <div>{renderTime(getSessionAverageTime(realtimeUrlHostTimeTrack))}</div>
        </div>
      </Col>
      <Col span={isTablet ? 24 : 12}>
        <div
          style={{
            ...MIDDLE_STYLE,
            justifyContent: 'space-between',
            padding: '15px 20px',
            backgroundColor: GLOBAL_THEME_COLOR.$primary_color,
            border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
            borderRadius: 10,
          }}>
          <div style={{ float: 'left' }}>
            <h4 style={{ margin: 0 }}>
              <TbActivity /> Most active hour
            </h4>
          </div>
          <div>{}</div>
          <div style={{ marginRight: 10 }}>
            From <span style={{ fontWeight: 'bold' }}>{moment(timeRange[0]).format('HH:mm')}</span>{' '}
            {''}
            to <span style={{ fontWeight: 'bold' }}>{moment(timeRange[1]).format('HH:mm')}</span>
          </div>
        </div>
      </Col>
    </Row>
  );
};

export default TimeTrackerTabStatisticsSection;
