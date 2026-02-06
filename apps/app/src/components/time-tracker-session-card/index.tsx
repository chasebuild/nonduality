import React, { useEffect, useState } from 'react';

import { CalendarOutlined, ClockCircleOutlined, LoadingOutlined } from '@ant-design/icons';
import { Card } from 'antd';
import moment from 'moment';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { TimeTrackerSession } from '@/gql/graphql';
import { convertDecimalToTime, convertSecondsToTime } from '@/utils';
import {
  collectTotalTimeFromTimeSheet,
  convertPieChartDateFromTimeSheet,
  convertPrimitiveTrackedTabsToJSON,
  handleCollectTimeTrackSheet,
} from '@/utils/time-tracker.util';

import LoadableContainer from '../loadable-container';
import TimeTrackerModeTag from '../time-tracker-mode-tag';
import TimelessTabsPieChart from '../timeless-tabs-pie-chart';

type Props = {
  session: TimeTrackerSession;
  onClick: (session: TimeTrackerSession) => void;
  style?: React.CSSProperties;
};

const TimeTrackerSessionCard = ({ session, style, onClick }: Props) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [pieChartData, setPieChartData] = useState<any[]>([]);
  const [totalTime, setTotalTime] = useState<number>(0);

  useEffect(() => {
    const init = () => {
      setLoading(true);
      const _trackedTabs = convertPrimitiveTrackedTabsToJSON(session.trackedTabs);
      const _timeTrackSheet = handleCollectTimeTrackSheet(_trackedTabs, 'host');
      const totalTimeValue = collectTotalTimeFromTimeSheet(_timeTrackSheet);
      setTotalTime(totalTimeValue);
      const _pieChartData = convertPieChartDateFromTimeSheet(_timeTrackSheet);
      setPieChartData(_pieChartData);
      setLoading(false);
    };
    init();
  }, [session]);

  return (
    <Card
      hoverable
      onClick={() => onClick(session)}
      style={{
        ...style,
        cursor: 'pointer',
        overflow: 'hidden',
        width: 'fit-content',
        padding: '0px 5px',
        borderRadius: 20,
        backgroundColor: GLOBAL_THEME_COLOR.$primary_color,
        border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
      }}>
      <LoadableContainer isLoading={loading} loadComponent={<LoadingOutlined />}>
        <div
          style={{
            ...MIDDLE_STYLE,
            justifyContent: 'space-between',
          }}>
          <div>
            <CalendarOutlined style={{ marginRight: 10 }} />
            {moment.unix(session.date).format('DD-MM-YYYY')}
          </div>
          <div
            style={{
              ...MIDDLE_STYLE,
              color: GLOBAL_THEME_COLOR.$dark_text_color,
            }}>
            <TimeTrackerModeTag productivityMode={session.mode} />
          </div>
        </div>
        <div style={{ ...MIDDLE_STYLE }}>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 'bolAd', fontSize: 25 }}>
              {convertSecondsToTime(parseInt(totalTime.toString()))}
            </div>
            <div style={{ color: GLOBAL_THEME_COLOR.$dark_text_color, marginTop: 5 }}>
              <ClockCircleOutlined /> From{' '}
              <span>{convertDecimalToTime(session.session_start_time)}</span> to{' '}
              <span>{convertDecimalToTime(session.session_end_time)}</span>
            </div>
          </div>
          <TimelessTabsPieChart
            rootStyle={{
              width: 120,
              height: 130,
              left: 30,
            }}
            tooltipHidden
            data={pieChartData}
          />
        </div>
      </LoadableContainer>
    </Card>
  );
};

export default TimeTrackerSessionCard;
