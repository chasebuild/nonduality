import React from 'react';

import { SplashScreen, TimeTrackerContainer } from '@/components';
import { useTimeMachineContext } from '@/hooks';

type Props = any;

const TimeTrackerActiveSessionScreen = (props: Props) => {
  const { isTimeMachineReady } = useTimeMachineContext();
  return isTimeMachineReady ? <TimeTrackerContainer /> : <SplashScreen />;
};

export default TimeTrackerActiveSessionScreen;
