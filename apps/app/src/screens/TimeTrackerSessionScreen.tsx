import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';

import { Content } from 'antd/es/layout/layout';

import { Card, Col, Layout, Row } from 'antd';

import {
  LoadableContainer,
  SplashScreen,
  TimeMachineProvider,
  TimeTrackerSessionAppBar,
  TimelessTimeAllocationSection,
  TimelessTimelineRangeContainer,
} from '@/components';
import TimeTrackerActiveLogSection from '@/components/time-tracker-active-log-section';
import { GLOBAL_THEME_COLOR } from '@/constants';
import { TimeTrackerSession } from '@/gql/graphql';
import { useBreakpoint } from '@/hooks';
import { fetchTimeTrackerSession } from '@/stores';
import { convertPrimitiveTrackedTabsToJSON } from '@/utils/time-tracker.util';

type Props = any;

const TimeTrackerSessionScreen = (props: Props) => {
  const [loading, setLoading] = useState<boolean>(false);
  const { isTablet } = useBreakpoint();
  const [timeTrackerSession, setTimeTrackerSession] = useState<TimeTrackerSession>(
    undefined as any
  );
  const { sessionId } = useParams<{
    sessionId: string;
  }>();

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const session = await fetchTimeTrackerSession(sessionId);
      if (session) setTimeTrackerSession(session);
      setLoading(false);
    };
    init();
  }, [sessionId]);

  return (
    <LoadableContainer isLoading={loading || !timeTrackerSession} loadComponent={<SplashScreen />}>
      <TimeMachineProvider
        preview
        timeTrackerSetting={{
          interrupt_on_close: false,
          limit_least_used_time: 0,
          session_start_time: timeTrackerSession?.session_start_time,
          session_end_time: timeTrackerSession?.session_end_time,
          mode: timeTrackerSession?.mode,
        }}
        sessionDate={timeTrackerSession?.date}
        defaultTrackedTabs={
          timeTrackerSession?.trackedTabs
            ? convertPrimitiveTrackedTabsToJSON(timeTrackerSession?.trackedTabs)
            : []
        }>
        <Card
          title={<TimeTrackerSessionAppBar session={timeTrackerSession} />}
          style={{
            backgroundColor: GLOBAL_THEME_COLOR.$background_color,
            margin: '20px',
            borderRadius: '20px',
            overflow: 'hidden',
            marginBottom: 100,
          }}>
          <React.Fragment>
            <Layout>
              <Content
                style={{
                  padding: '20px 30px',
                  background: GLOBAL_THEME_COLOR.$secondary_color,
                }}>
                <Row gutter={20}>
                  <Col span={isTablet ? 24 : 16}>
                    <TimelessTimelineRangeContainer />
                    <TimeTrackerActiveLogSection />
                  </Col>
                  <Col span={isTablet ? 24 : 8}>
                    <TimelessTimeAllocationSection />
                  </Col>
                </Row>
              </Content>
            </Layout>
          </React.Fragment>
        </Card>
      </TimeMachineProvider>
    </LoadableContainer>
  );
};

export default TimeTrackerSessionScreen;
