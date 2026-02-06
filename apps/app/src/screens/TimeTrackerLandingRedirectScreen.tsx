/* eslint-disable react-hooks/exhaustive-deps */
import React from 'react';
import { Redirect } from 'react-router';

import { LoadableContainer, SplashScreen } from '@/components';
import { useExtractTimeTrackerInfo, useLoadTimeTrackerInfo } from '@/hooks';
import { useAuthStore, useTimeTrackerStore } from '@/stores';

type Props = any;

const TimeTrackerLandingRedirectScreen = (props: Props) => {
  useLoadTimeTrackerInfo();
  const { user } = useAuthStore();
  const { timeTrackerLoading } = useTimeTrackerStore();
  const { isSessionRunning } = useExtractTimeTrackerInfo();

  return (
    <LoadableContainer isLoading={timeTrackerLoading} loadComponent={<SplashScreen />}>
      {user && isSessionRunning ? (
        <Redirect to={`/time-tracker/active`} />
      ) : (
        <Redirect to={`/time-tracker/landing`} />
      )}
    </LoadableContainer>
  );
};

export default TimeTrackerLandingRedirectScreen;
