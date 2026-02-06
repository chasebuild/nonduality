import React from 'react';
import { Redirect } from 'react-router';

import { AnimatedComponent, TimeTrackerFocusModeSetting } from '@/components';
import TabLensLandingSection from '@/components/time-tracker-landing-section';
import { MIDDLE_STYLE } from '@/constants';
import { TimeTrackerProductivityMode } from '@/gql/graphql';
import { useExtractTimeTrackerInfo, useTimeMachineContext } from '@/hooks';

type Props = any;

const TimeTrackerGoalSettingScreen = (props: Props) => {
  const { productivityMode: mode } = useTimeMachineContext();
  const { isSessionRunning } = useExtractTimeTrackerInfo();

  if (isSessionRunning) return <Redirect to="/time-tracker/active" />;
  return (
    <div style={{ ...MIDDLE_STYLE }}>
      <AnimatedComponent.OpacityFadeInDiv delay={300}>
        {mode === TimeTrackerProductivityMode.FocusMode ? (
          <TimeTrackerFocusModeSetting />
        ) : (
          <TabLensLandingSection />
        )}
      </AnimatedComponent.OpacityFadeInDiv>
    </div>
  );
};

export default TimeTrackerGoalSettingScreen;
