import React, { useMemo } from 'react';

import { Card, Col, Row } from 'antd';

import {
  AnimatedComponent,
  LoadableContainer,
  TimeTrackerGarbageTabsSection,
  TimeTrackerTabStatisticsSection,
  TimelessCurrentBrowsingTab,
  TimelessTimeAllocationSection,
  TimelessTimelineRangeContainer,
} from '@/components';
import { GLOBAL_THEME_COLOR } from '@/constants';
import { useBreakpoint, useGrantPermissionEvent, useTimeMachineContext } from '@/hooks';
import { TimeTrackerBlankScreen } from '@/screens';
import { useAuthStore, useWindowStore } from '@/stores';

import TimeTrackerActiveLogSection from '../time-tracker-active-log-section';

type Props = any;

const TimeTrackerContainer = (props: Props) => {
  const { isTablet } = useBreakpoint();
  const { rawTrackedTabs } = useTimeMachineContext();
  const { windows } = useWindowStore();
  const { extensionPermissions } = useAuthStore();

  const historyPermissionGranted = useMemo(
    () => extensionPermissions.some(permission => permission === 'history'),
    [extensionPermissions]
  );

  useGrantPermissionEvent(() => windows.length !== 0, [windows], 'history', 'time_tracker');

  return (
    <AnimatedComponent.OpacityFadeInDiv delay={300}>
      <LoadableContainer
        isLoading={rawTrackedTabs.length === 0}
        loadComponent={<TimeTrackerBlankScreen />}>
        <Card style={{ backgroundColor: GLOBAL_THEME_COLOR.$background_color }}>
          <Row gutter={10}>
            <Col span={isTablet ? 24 : 16}>
              <TimelessTimelineRangeContainer />
              <TimeTrackerTabStatisticsSection />
              <TimeTrackerActiveLogSection />
              {historyPermissionGranted && <TimeTrackerGarbageTabsSection />}
            </Col>
            <Col span={isTablet ? 24 : 8}>
              <TimelessCurrentBrowsingTab />
              <TimelessTimeAllocationSection />
            </Col>
          </Row>
        </Card>
      </LoadableContainer>
    </AnimatedComponent.OpacityFadeInDiv>
  );
};

export default TimeTrackerContainer;
