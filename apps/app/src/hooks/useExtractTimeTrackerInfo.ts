import { useMemo } from 'react';

import { TimeTrackerSessionSetting } from '@/gql/graphql';
import { SessionStatus } from '@/models';
import { getTimeTrackerSessionStatus, useTimeTrackerStore } from '@/stores';

export const useExtractTimeTrackerInfo = () => {
  const { userTimeTrackerInfo } = useTimeTrackerStore();
  const timeTrackerSetting = useMemo(
    () => userTimeTrackerInfo.time_tracker_setting as TimeTrackerSessionSetting,
    [userTimeTrackerInfo]
  );
  const sessionStatus = useMemo(
    () => getTimeTrackerSessionStatus(userTimeTrackerInfo.time_tracker_setting),
    [userTimeTrackerInfo]
  );
  const isSessionRunning = useMemo(
    () => timeTrackerSetting && sessionStatus === SessionStatus.Running,
    [timeTrackerSetting, sessionStatus]
  );
  const timeTrackerSessions = useMemo(
    () => userTimeTrackerInfo.time_tracker_sessions,
    [userTimeTrackerInfo]
  );

  return {
    userTimeTrackerInfo,
    timeTrackerSetting,
    sessionStatus,
    isSessionRunning,
    timeTrackerSessions,
  };
};
