import React, { useContext } from 'react';

import { TimeTrackerEngineState, TimeTrackerProductivityMode } from '@/gql/graphql';
import { BrowsingTabTask, TimeTrackSheet } from '@/models';

type SetTimeTrackMethodType = (timeTrack: TimeTrackSheet) => void;

type TimeRange = [Date, Date];

export type TimeMachineContextType = {
  preview: boolean;
  sessionDate: number;
  isTimeMachineReady: boolean;

  urlWithAccessedAtRecord: Record<string, number | undefined>;
  productivityMode: TimeTrackerProductivityMode | undefined;
  sessionStartTime: number;
  sessionEndTime: number;
  engineState: TimeTrackerEngineState;
  limitLeastUsedTime: number;
  trackedTabs: BrowsingTabTask[];
  rawTrackedTabs: BrowsingTabTask[];
  garbageCollectedTabs: BrowsingTabTask[];
  tabTimeTrack: TimeTrackSheet;
  realtimeTabTimeTrack: TimeTrackSheet;
  urlHostTimeTrack: TimeTrackSheet;
  realtimeUrlHostTimeTrack: TimeTrackSheet;
  realtimePointer: number;
  currentBrowsingTab: BrowsingTabTask | undefined;
  currentTimeDiff: number;
  realtimeTotalTime: number;
  selectedRangeEnabled: boolean;
  selectedTimePeriod: TimeRange;
  selectedRange: TimeRange | undefined;

  setUrlWithAccessedAtRecord: (record: Record<string, number | undefined>) => void;
  setSelectedTimePeriod: (selectedTimePeriod: TimeRange) => void;
  setProductivityMode: (mode: TimeTrackerProductivityMode | undefined) => void;
  setSessionStartTime: (startTime: number) => void;
  setSessionEndTime: (endTime: number) => void;
  setSelectedRangeEnabled: (selected: boolean) => void;
  setSelectedRange: (range: [Date, Date]) => void;
  setRealtimePointer: (time: number) => void;
  setLimitLeastUsedTime: (leastUsedTime: number) => void;
  setGarbageCollectedTabs: (garbageCollectedTabs: BrowsingTabTask[]) => void;
  setUrlHostTimeTrack: SetTimeTrackMethodType;
  setRealtimeUrlHostTimeTrack: SetTimeTrackMethodType;
  setTabTimeTrack: SetTimeTrackMethodType;
  setEngineState: (state: TimeTrackerEngineState) => void;
};

export const TimeMachineContext = React.createContext<TimeMachineContextType | undefined>(
  undefined
);

export const useTimeMachineContext = (): TimeMachineContextType => {
  const data = useContext(TimeMachineContext);
  return data as any;
};
