/* eslint-disable no-case-declarations */

/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo, useState } from 'react';

import moment from 'moment';

import {
  TimeTrackerEngineState,
  TimeTrackerProductivityMode,
  TimeTrackerSessionSetting,
} from '@/gql/graphql';
import { TimeMachineContext, useBrowserDevService, useBrowsingEventOnMount } from '@/hooks';
import { BrowsingTabTask, TaskEventType, TimeTrackSheet } from '@/models';
import { useAuthStore } from '@/stores';
import {
  getDateHoursTimestamp,
  getLastHourDateRange,
  getMinutes,
  getSecondTimestamp,
  getURLOrigin,
  maybeZero,
  unixToDate,
} from '@/utils';
import {
  collectTotalTimeFromTimeSheet,
  getCurrentSessionKey,
  handleCollectAllTabs,
  handleCollectTimeTrackSheet,
  handleUpdateTimeTrackSheet,
  lambdaFilterByTimeRange,
  lambdaSortByTimestamp,
  sortAndCoalesceTabs,
  writeTimeTrackerTask,
} from '@/utils/time-tracker.util';

import LoadableContainer from '../loadable-container';
import SplashScreen from '../splash-screen';

type Props = {
  children: React.ReactNode;
  sessionDate: number;
  timeTrackerSetting: Pick<
    TimeTrackerSessionSetting,
    | 'interrupt_on_close'
    | 'limit_least_used_time'
    | 'session_start_time'
    | 'session_end_time'
    | 'mode'
  >;
  defaultTrackedTabs: BrowsingTabTask[];
  preview?: boolean;
};

const ON_TAB_LENS_UPDATED = 'ON_TAB_LENS_UPDATED';
const ON_TAB_LENS_IDLE = 'ON_TAB_LENS_IDLE';
const blacklistWebsites = [];

const TimeMachineProvider = ({
  children,
  sessionDate,
  timeTrackerSetting,
  defaultTrackedTabs,
  preview,
}: Props) => {
  /** State for session time period */
  const { user } = useAuthStore();
  const [mode, setMode] = useState<TimeTrackerProductivityMode | undefined>(
    timeTrackerSetting?.mode
  );
  /** Subscribe to Pub/Sub event with the core engine (running in background script of the extension) */
  const { data } = useBrowsingEventOnMount(preview ? [] : [ON_TAB_LENS_UPDATED, ON_TAB_LENS_IDLE]);
  /** Time range of a time tracker session */
  const [sessionStartTime, setSessionStartTime] = useState<number>(
    getDateHoursTimestamp(unixToDate(sessionDate), timeTrackerSetting?.session_start_time)
  );
  const [sessionEndTime, setSessionEndTime] = useState<number>(
    getDateHoursTimestamp(unixToDate(sessionDate), timeTrackerSetting?.session_end_time)
  );

  const [loading, setLoading] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(!!preview);
  const browserDevService = useBrowserDevService();
  /** Tabs must be used at least every 10 minutes to not be in the list of least used tabs */
  const [garbageCollectedTabs, setGarbageCollectedTabs] = useState<BrowsingTabTask[]>([]);
  const [limitLeastUsedTime, setLimitLeastUsedTime] = useState<number>(0);
  const [internalTrackedTabs, setTrackedTabs] = useState<BrowsingTabTask[]>([]);
  /** Time track sheet for a specific tab url, not aggregated */
  const [tabTimeTrack, setTabTimeTrack] = useState<TimeTrackSheet>({});
  const [realtimeTabTimeTrack, setRealtimeTabTimeTrack] = useState<TimeTrackSheet>({});
  /** Aggregated time track sheet of tabTimeTrack, grouped by url host */
  const [urlHostTimeTrack, setUrlHostTimeTrack] = useState<TimeTrackSheet>({});
  const [realtimeUrlHostTimeTrack, setRealtimeUrlHostTimeTrack] = useState<TimeTrackSheet>({});
  /** Support realtime UI rendering of time pointer */
  const [realtimePointer, setRealTimePointer] = useState(0);
  const [engineState, setEngineState] = useState<TimeTrackerEngineState>(
    preview ? TimeTrackerEngineState.Ended : TimeTrackerEngineState.Idle
  );
  /** Time range selection, user can select a range a view from it */
  const [selectedRangeEnabled, setSelectedRangeEnabled] = useState<boolean>(false);
  const [selectedRange, setSelectedRange] = useState<[Date, Date] | undefined>(undefined);
  const [selectedTimePeriod, setSelectedTimePeriod] = useState<[Date, Date]>(
    getLastHourDateRange(unixToDate(sessionDate), 0, 1)
  );
  /** Time diff between the current accessed tab with the current time */
  const [currentTimeDiff, setCurrentTimeDiff] = useState<number>(0);
  const [currentBrowsingTab, setCurrentBrowsingTab] = useState<BrowsingTabTask | undefined>(
    undefined
  );
  const [urlWithAccessedAtRecord, setUrlWithAccessedAtRecord] = useState<
    Record<string, number | undefined>
  >({});

  const sortedTrackedTabs = useMemo(() => {
    const _coalescedTrackedTabs: BrowsingTabTask[] = [];
    sortAndCoalesceTabs(
      internalTrackedTabs,
      startTab => _coalescedTrackedTabs.push(startTab),
      'asc'
    );
    return _coalescedTrackedTabs;
  }, [internalTrackedTabs]);

  const timeFilteredTrackedTabs = useMemo(() => {
    /** Sort tracked tabs by time lambda and specific time range selection */
    const _timeFilteredTrackedTabs = sortedTrackedTabs
      .filter(tab =>
        selectedRangeEnabled ? selectedRange && lambdaFilterByTimeRange(tab, selectedRange) : true
      )
      .filter(tab => preview || lambdaFilterByTimeRange(tab, selectedTimePeriod));
    return _timeFilteredTrackedTabs;
  }, [sortedTrackedTabs, selectedRange, selectedTimePeriod]);
  /** REALTIME: Total time spent */
  const realtimeTotalTime = useMemo<number>(() => {
    const baseValue = collectTotalTimeFromTimeSheet(urlHostTimeTrack);
    if (engineState === TimeTrackerEngineState.Offline) return baseValue;
    return baseValue + currentTimeDiff;
  }, [urlHostTimeTrack, currentTimeDiff]);

  /** Update the time track sheet of tabs */
  const handleUpdateTimeTrack = (url: string, timeDiff: number) => {
    /** Aggregate the data and update time tracked for url host */
    const urlHost = getURLOrigin(url);
    /** Update time tracked for tab url */
    handleUpdateTimeTrackSheet(
      [setTabTimeTrack, setRealtimeTabTimeTrack],
      tabTimeTrack,
      url,
      maybeZero(tabTimeTrack[url]?.value) + timeDiff
    );
    handleUpdateTimeTrackSheet(
      [setUrlHostTimeTrack, setRealtimeUrlHostTimeTrack],
      urlHostTimeTrack,
      urlHost,
      maybeZero(urlHostTimeTrack[urlHost]?.value) + timeDiff
    );
  };

  /** Action dispatched when the tracked on button is turn on or running */
  const handleTrackOnRunning = (
    browsingTabTask: BrowsingTabTask,
    _currentBrowsingTab: BrowsingTabTask | undefined,
    force?: boolean
  ) => {
    const url: string = browsingTabTask.url || '';
    const blacklisted = blacklistWebsites.some(website => url?.includes(website));
    const notAccessed = !_currentBrowsingTab || url !== _currentBrowsingTab?.url;
    // const uniqueUrlHost =
    //   getURLOrigin(sortedTrackedTabs[0]?.url) !== getURLOrigin(browsingTabTask?.url || '');
    if (force || (!blacklisted && notAccessed)) {
      if (_currentBrowsingTab && _currentBrowsingTab?.url) {
        const currentTimestamp = browsingTabTask.timestamp;
        const timeDiff = currentTimestamp - (_currentBrowsingTab?.timestamp || sessionStartTime);
        const url = _currentBrowsingTab.url;
        handleUpdateTimeTrack(url, timeDiff);
      }
      handleAddTrackedTabs(browsingTabTask);
    }
  };

  /** Action to add tracked tab item to local storage and update its state */
  const handleAddTrackedTabs = (browsingTabTask: BrowsingTabTask) => {
    if (timeTrackerSetting && user)
      writeTimeTrackerTask(
        user.username,
        getCurrentSessionKey(timeTrackerSetting.mode),
        browsingTabTask
      );
    setTrackedTabs(_trackedTabs => [..._trackedTabs, browsingTabTask]);
  };

  const generateInteruptTask = () => {
    const browsingTabTask = {
      ...internalTrackedTabs[0],
      timestamp: getSecondTimestamp(),
      type: TaskEventType.Interupt,
    };
    return browsingTabTask;
  };

  /** EVENT: Last accessed tab or current accessed tab */
  useEffect(() => {
    if (preview) return;
    setCurrentBrowsingTab(timeFilteredTrackedTabs[0] || undefined);
  }, [timeFilteredTrackedTabs]);

  /** Update time diff between the current browsing tab with the current time */
  useEffect(() => {
    if (preview) return;
    if (engineState === TimeTrackerEngineState.Offline) return;
    const timestamp = getSecondTimestamp();
    setCurrentTimeDiff(timestamp - (currentBrowsingTab?.timestamp || sessionStartTime));
  }, [currentBrowsingTab, realtimePointer]);

  /** RUNNING: Handle interrupt event on engine state changed */
  useEffect(() => {
    if (preview) return;
    if (!mounted) return;
    if (internalTrackedTabs.length > 0) {
      if (engineState === TimeTrackerEngineState.Running) {
        const browsingTabTask = {
          ...internalTrackedTabs[0],
          timestamp: getSecondTimestamp(),
          type: TaskEventType.Normal,
        };
        setCurrentBrowsingTab(browsingTabTask);
        handleTrackOnRunning(browsingTabTask, browsingTabTask, true);
      } else {
        const interuptTask = generateInteruptTask();
        if (currentBrowsingTab) handleUpdateTimeTrack(currentBrowsingTab.url || '', 0);
        if (timeFilteredTrackedTabs[0]?.type !== TaskEventType.Interupt) {
          /** Update time when adding interupt task */
          if (currentBrowsingTab)
            handleUpdateTimeTrack(
              currentBrowsingTab.url || '',
              interuptTask.timestamp - currentBrowsingTab.timestamp
            );
          setCurrentTimeDiff(0);
          /** Adding new interupt task into the list of tracking tabs */
          handleAddTrackedTabs(interuptTask);
        }
      }
    }
  }, [engineState, mounted]);

  /** REALTIME: Track url host time spent in real time */
  useEffect(() => {
    if (preview) return;
    if (!mounted) return;
    if (engineState === TimeTrackerEngineState.Offline) return;
    const url = currentBrowsingTab?.url;
    if (engineState === TimeTrackerEngineState.Running && url) {
      handleUpdateTimeTrackSheet(
        [setRealtimeTabTimeTrack],
        realtimeTabTimeTrack,
        url,
        maybeZero(tabTimeTrack[url]?.value) + currentTimeDiff
      );
      const urlHost = getURLOrigin(url);
      handleUpdateTimeTrackSheet(
        [setRealtimeUrlHostTimeTrack],
        realtimeUrlHostTimeTrack,
        urlHost,
        maybeZero(urlHostTimeTrack[urlHost]?.value) + currentTimeDiff
      );
    }
  }, [currentBrowsingTab, currentTimeDiff, engineState, mounted]);

  /** EVENT: Collect garbage tabs */
  useEffect(() => {
    if (preview) return;
    if (!mounted) return;
    const handleCollectGarbage = async () => {
      const tabs = await handleCollectAllTabs(browserDevService);
      const collectedTabs: BrowsingTabTask[] = [];
      for (const tab of tabs) {
        if (!tab.url) continue;
        const now = moment().unix();
        const lastAccessAt = (urlWithAccessedAtRecord[tab.url] || 0) / 1000 || sessionStartTime;
        if (now - lastAccessAt > getMinutes(limitLeastUsedTime)) {
          collectedTabs.push({
            ...(tab as any),
            lastAccessed: lastAccessAt,
            timestamp: lastAccessAt,
            type: TaskEventType.Normal,
          });
        }
      }
      setGarbageCollectedTabs(
        collectedTabs.sort((tabA, tabB) => lambdaSortByTimestamp(tabA, tabB, 'asc'))
      );
    };
    handleCollectGarbage();
  }, [urlWithAccessedAtRecord, limitLeastUsedTime]);

  /** EVENT: Update the realtime pointer if the engine is running */
  useEffect(() => {
    if (preview) return;
    if (!mounted) return;
    if (engineState === TimeTrackerEngineState.Offline) return;
    if (internalTrackedTabs.length > 0) {
      const timer = setInterval(() => {
        setRealTimePointer(time => (time = time + 1));
      }, 1000);

      return () => {
        clearInterval(timer);
      };
    }
  }, [internalTrackedTabs.length === 1, engineState]);

  /** EVENT: Watch for event from the subcription server and update event */
  useEffect(() => {
    if (!data) return;
    if (preview) return;
    if (!mounted) return;
    if (engineState === TimeTrackerEngineState.Offline) return;
    switch (data.onBrowsingEventUpdated.event_name) {
      case ON_TAB_LENS_IDLE:
        setEngineState(TimeTrackerEngineState.Idle);
        return;
      case ON_TAB_LENS_UPDATED:
        if (!data.onBrowsingEventUpdated.properties) return;
        setEngineState(TimeTrackerEngineState.Running);
        const browsingTabTask: BrowsingTabTask = JSON.parse(data.onBrowsingEventUpdated.properties);
        handleTrackOnRunning(browsingTabTask, currentBrowsingTab);
        return;
    }
  }, [data, engineState, mounted]);

  /** EVENT: If the time pointer is out of sync, sync back with the total time */
  useEffect(() => {
    if (preview) return;
    if (!mounted) return;
    if (engineState === TimeTrackerEngineState.Offline) return;
    if (Math.abs(realtimePointer - realtimeTotalTime) > 60) {
      setRealTimePointer(realtimeTotalTime);
    }
  }, [realtimeTotalTime, realtimePointer]);

  /** EVENT: Sync the state with the remote time tracker setting */
  useEffect(() => {
    setLoading(true);
    setTrackedTabs(defaultTrackedTabs);
    [setRealtimeUrlHostTimeTrack, setUrlHostTimeTrack].forEach(action =>
      action(handleCollectTimeTrackSheet(defaultTrackedTabs, 'host'))
    );
    [setRealtimeTabTimeTrack, setTabTimeTrack].forEach(action =>
      action(handleCollectTimeTrackSheet(defaultTrackedTabs, 'url'))
    );
    setLoading(false);
  }, [defaultTrackedTabs]);

  /** EVENT: Update time track sheet based on select date range */
  useEffect(() => {
    if (preview) return;
    const filteredTrackedTabs = internalTrackedTabs.filter(tab =>
      lambdaFilterByTimeRange(tab, selectedTimePeriod)
    );
    [setRealtimeUrlHostTimeTrack, setUrlHostTimeTrack].forEach(action =>
      action(handleCollectTimeTrackSheet(filteredTrackedTabs, 'host'))
    );
    [setRealtimeTabTimeTrack, setTabTimeTrack].forEach(action =>
      action(handleCollectTimeTrackSheet(filteredTrackedTabs, 'url'))
    );
  }, [internalTrackedTabs, selectedTimePeriod, selectedRangeEnabled, selectedRangeEnabled]);

  /** EVENT: Wait for the engine to be ready */
  useEffect(() => {
    const [_sessionStartTime, _sessionEndTime] = [
      getDateHoursTimestamp(unixToDate(sessionDate), timeTrackerSetting?.session_start_time),
      getDateHoursTimestamp(unixToDate(sessionDate), timeTrackerSetting?.session_end_time),
    ];
    setMode(timeTrackerSetting?.mode);
    setLimitLeastUsedTime(maybeZero(timeTrackerSetting?.limit_least_used_time));
    setSessionStartTime(_sessionStartTime);
    setSessionEndTime(_sessionEndTime);

    if (internalTrackedTabs[0]?.type === TaskEventType.Interupt) {
      setEngineState(TimeTrackerEngineState.Offline);
    }
    setTimeout(() => {
      setMounted(true);
    }, 1000);
  }, [internalTrackedTabs, timeTrackerSetting]);

  /** EVENT: If the engine is unloaded (close or refresh) => Handle unloaded events */
  useEffect(() => {
    if (preview) return;
    const eventHandler = function (e) {
      e.preventDefault();
      if (engineState !== TimeTrackerEngineState.Offline) {
        setEngineState(TimeTrackerEngineState.Offline);
      }
    };
    window.addEventListener('beforeunload', eventHandler);
    return () => {
      window.removeEventListener('beforeunload', eventHandler);
    };
  }, [engineState]);

  return (
    <TimeMachineContext.Provider
      value={{
        preview: !!preview,
        sessionDate,
        urlWithAccessedAtRecord,
        isTimeMachineReady: mounted,
        productivityMode: mode,
        selectedTimePeriod,
        sessionStartTime,
        sessionEndTime,
        currentBrowsingTab,
        currentTimeDiff,
        engineState,
        garbageCollectedTabs,
        limitLeastUsedTime,
        realtimePointer,
        realtimeTotalTime,
        realtimeUrlHostTimeTrack,
        realtimeTabTimeTrack,
        trackedTabs: timeFilteredTrackedTabs,
        rawTrackedTabs: sortedTrackedTabs,
        urlHostTimeTrack,
        tabTimeTrack,
        selectedRange,
        selectedRangeEnabled,

        setSelectedTimePeriod,
        setUrlWithAccessedAtRecord,
        setProductivityMode: setMode,
        setSessionStartTime,
        setSessionEndTime,
        setSelectedRangeEnabled,
        setSelectedRange,
        setRealtimePointer: setRealTimePointer,
        setEngineState,
        setGarbageCollectedTabs,
        setLimitLeastUsedTime,
        setRealtimeUrlHostTimeTrack: setRealtimeUrlHostTimeTrack,
        setUrlHostTimeTrack,
        setTabTimeTrack,
      }}>
      <LoadableContainer isLoading={loading} loadComponent={<SplashScreen />}>
        {children}
      </LoadableContainer>
    </TimeMachineContext.Provider>
  );
};

export default TimeMachineProvider;
