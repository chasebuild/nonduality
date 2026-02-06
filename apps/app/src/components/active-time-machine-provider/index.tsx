import React, { useMemo } from 'react';

import moment from 'moment';

import { useExtractTimeTrackerInfo, useLoadTimeTrackerInfo } from '@/hooks';
import { useAuthStore, useTimeTrackerStore } from '@/stores';
import { getCurrentSessionKey, getTimeTrackerSessionTasks } from '@/utils/time-tracker.util';

import TimeMachineProvider from '../time-machine-provider';

type Props = {
  children: React.ReactNode;
};

const ActiveTimeMachineProvider = ({ children }: Props) => {
  useLoadTimeTrackerInfo();
  const { timeTrackerSetting } = useExtractTimeTrackerInfo();
  const { user } = useAuthStore();
  const { userTimeTrackerInfo } = useTimeTrackerStore();
  const timeTrackerSessions = useMemo(() => {
    if (user && userTimeTrackerInfo.time_tracker_setting) {
      const key = getCurrentSessionKey(userTimeTrackerInfo.time_tracker_setting.mode);
      return getTimeTrackerSessionTasks(user.username, key);
    }
    return [];
  }, [user, userTimeTrackerInfo]);

  return (
    <TimeMachineProvider
      timeTrackerSetting={timeTrackerSetting}
      sessionDate={moment().unix()}
      defaultTrackedTabs={timeTrackerSessions}>
      {children}
    </TimeMachineProvider>
  );
};

export default ActiveTimeMachineProvider;
