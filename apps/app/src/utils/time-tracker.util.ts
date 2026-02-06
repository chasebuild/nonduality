/* eslint-disable no-loop-func */
import { endOfDay, startOfDay } from 'date-fns';
import moment from 'moment';
import Browser from 'webextension-polyfill';

import { TimeTrackerProductivityMode } from '@/gql/graphql';
import { IBrowserDevService } from '@/messaging';
import { BrowsingTabTask, TaskEventType, TimeTrackSheet } from '@/models';

import { getLastHourDateRange, getUnixHours } from './date.util';
import { getDateHoursTimestamp } from './date.util';
import { unixToDate } from './date.util';
import { generateHSLColor, getURLOrigin } from './string.util';

export function getTimeTrackerSessionTasks(
  email: string,
  timeTrackerIdentifier: string
): BrowsingTabTask[] {
  const key = `time-tracker/${email}/${timeTrackerIdentifier}`;
  const timeTrackerSessions = localStorage.getItem(key);
  let data = [];
  try {
    data = JSON.parse(timeTrackerSessions || '') || [];
  } catch {
    data = [];
  }
  return data;
}

export function writeTimeTrackerTask(
  username: string,
  timeTrackerIdentifier: string,
  trackedTab: BrowsingTabTask
) {
  const key = `time-tracker/${username}/${timeTrackerIdentifier}`;
  const timeTrackerSessions = getTimeTrackerSessionTasks(username, timeTrackerIdentifier);
  localStorage.setItem(
    key,
    JSON.stringify([
      ...timeTrackerSessions,
      // {
      //   ...trackedTab,
      //   title: trackedTab.title.split('-')[0],
      //   url: getURLOrigin(trackedTab.url),
      // } as BrowsingTabTask,
      trackedTab,
    ])
  );
}

export const lambdaSortByTimestamp = (
  tabA: BrowsingTabTask,
  tabB: BrowsingTabTask,
  order: 'asc' | 'dsc'
) => (order === 'dsc' ? tabA.timestamp - tabB.timestamp : tabB.timestamp - tabA.timestamp);

export const lambdaFilterByTimeRange = (tabA: BrowsingTabTask, timeRange: [Date, Date]) => {
  const [start, end] = timeRange.map(t => moment(t).unix());
  return tabA.timestamp > start && tabA.timestamp < end;
};

export const getCurrentSessionKey = (mode: TimeTrackerProductivityMode) =>
  `${moment().format('DD-MM-YYYY')}/${mode}`;

export const coalesceTabs = (
  browsingTabTasks: BrowsingTabTask[],
  callback: (startTab: BrowsingTabTask, endTab?: BrowsingTabTask) => void
) => {
  for (let startIndex = 0; startIndex < browsingTabTasks.length; startIndex++) {
    const startTab = browsingTabTasks[startIndex];
    if (startIndex === browsingTabTasks.length - 1 || startTab.type === TaskEventType.Interupt) {
      callback(startTab);
      continue;
    }
    for (let endIndex = startIndex + 1; endIndex < browsingTabTasks.length; endIndex++) {
      const endTab = browsingTabTasks[endIndex];
      const [startUrlHost, endUrlHost] = [
        getURLOrigin(startTab.url || ''),
        getURLOrigin(endTab.url || ''),
      ];
      if (startUrlHost !== endUrlHost || endTab.type === TaskEventType.Interupt) {
        callback(startTab, endTab);
        startIndex = endIndex - 1;
        break;
      }
    }
  }
};

export const sortAndCoalesceTabs = (
  trackedTabs: BrowsingTabTask[],
  callback: (startTab: BrowsingTabTask, endTab?: BrowsingTabTask) => void,
  order: 'asc' | 'dsc'
) => {
  /** Sort tracked tabs by time lambda and specific time range selection */
  const _sortedTrackedTabs = trackedTabs.sort((tabA, tabB) =>
    lambdaSortByTimestamp(tabA, tabB, order)
  );
  /** Coalescing tracked tabs */
  return coalesceTabs(_sortedTrackedTabs, callback);
};

export const handleCollectAllTabs = async (
  browserDevService: IBrowserDevService
): Promise<Browser.Tabs.Tab[]> => {
  let tabs: Browser.Tabs.Tab[] = [];
  const windows = await browserDevService.fetchWindows();
  for (const window of windows) {
    tabs = tabs.concat(window.tabs || []);
  }
  return tabs;
};

export const handleUpdateTimeTrackSheet = (
  dispatchers: React.Dispatch<any>[],
  existingTrackSheet: TimeTrackSheet,
  url: string,
  value: number
) => {
  dispatchers.map(dispatcher =>
    dispatcher({
      ...existingTrackSheet,
      [url]: {
        lastAccessedAt: moment().unix(),
        value: value,
      },
    })
  );
};

export const handleCollectTimeTrackSheet = (trackedTabs: BrowsingTabTask[], by: 'host' | 'url') => {
  let timeTrackSheet: TimeTrackSheet = {};
  sortAndCoalesceTabs(
    trackedTabs,
    (startTab, endTab) => {
      if (startTab.url && endTab?.url) {
        const key = by === 'host' ? getURLOrigin(startTab.url) : startTab.url;
        const currentValue = timeTrackSheet[key]?.value || 0;
        const timeDiff = endTab.timestamp - startTab.timestamp;
        timeTrackSheet = {
          ...timeTrackSheet,
          [key]: {
            lastAccessedAt: moment().unix(),
            value: currentValue + timeDiff,
          },
        };
      }
    },
    'dsc'
  );
  return timeTrackSheet;
};

export const collectTotalTimeFromTimeSheet = (timeTrackSheet: TimeTrackSheet): number => {
  const timestamps = (Object.keys(timeTrackSheet) || {}).map(key => timeTrackSheet[key].value);
  const baseValue = timestamps.length > 0 ? timestamps.reduce((tA, tB) => tA + tB) : 0;
  return baseValue;
};

export const convertPieChartDateFromTimeSheet = (timeTrackSheet: TimeTrackSheet) => {
  return Object.keys(timeTrackSheet).map(urlHost => {
    return {
      id: urlHost,
      color: generateHSLColor(urlHost),
      label: urlHost,
      value: timeTrackSheet[urlHost].value,
    };
  });
};

export const convertPrimitiveTrackedTabsToJSON = (_primitive: string | undefined) =>
  JSON.parse(JSON.parse(_primitive || '[]') || []);

export const getSessionAverageTime = (timeTrackSheet: TimeTrackSheet) => {
  const keys = Object.keys(timeTrackSheet);
  let time = 0;
  for (const tabKey of keys) {
    time += timeTrackSheet[tabKey].value;
  }
  return time / keys.length;
};

export const getMostCrazyTimeSpan = (sessionDate: Date, trackedTabs: BrowsingTabTask[]) => {
  const defaultTimespan = [new Date(), new Date()];
  if (trackedTabs.length <= 0) return defaultTimespan;
  const [startIndex, endIndex] = [trackedTabs.length - 1, 0];
  const [rangeBegin, rangeEnd] = [
    trackedTabs[startIndex].timestamp,
    trackedTabs[endIndex].timestamp,
  ];
  let beginHour = getUnixHours(rangeBegin);
  const endHour = Math.min(getUnixHours(rangeEnd) + 1, 24);
  let [maxTabsCount, maxTabsTimeSpan] = [0, defaultTimespan];
  for (; beginHour < endHour; beginHour += 2) {
    const [currentBeginHour, currentEndHour] = [
      unixToDate(getDateHoursTimestamp(sessionDate, beginHour)),
      unixToDate(getDateHoursTimestamp(sessionDate, beginHour + 2)),
    ];
    const tabs = trackedTabs.filter(tab =>
      lambdaFilterByTimeRange(tab, [currentBeginHour, currentEndHour])
    );
    if (tabs.length > maxTabsCount) {
      maxTabsTimeSpan = [currentBeginHour, currentEndHour];
      maxTabsCount = tabs.length;
    }
  }
  return maxTabsTimeSpan;
};

export enum TimePeriod {
  LastHour = 'Last hour',
  Last3Hour = 'Last 3 hours',
  EntireDay = 'Entire Day',
  SessionTime = 'Only session time',
}

export const getTimePeriodRange = (
  sessionDate: number,
  sessionStartTime: number,
  sessionEndTime: number,
  timePeriod: TimePeriod
): [Date, Date] => {
  switch (timePeriod) {
    case TimePeriod.LastHour:
      return getLastHourDateRange(unixToDate(sessionDate), 0, 1);
    case TimePeriod.Last3Hour:
      return getLastHourDateRange(unixToDate(sessionDate), -2, 1);
    case TimePeriod.SessionTime:
      return [unixToDate(sessionStartTime), unixToDate(sessionEndTime)];
    case TimePeriod.EntireDay:
      return [startOfDay(sessionDate * 1000), endOfDay(sessionDate * 1000)];
  }
};
