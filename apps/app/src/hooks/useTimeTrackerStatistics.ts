import { useEffect, useState } from 'react';

import moment from 'moment';

import { MONTH_LIST, dateToUnix, getAllDatesOfMonth } from '@/utils';
import {
  collectTotalTimeFromTimeSheet,
  convertPrimitiveTrackedTabsToJSON,
  handleCollectTimeTrackSheet,
} from '@/utils/time-tracker.util';

import { useExtractTimeTrackerInfo } from './useExtractTimeTrackerInfo';

export type TotalTimeMap = Record<string, number>;

export const useTimeTrackerStatistics = () => {
  const [selectedMonths, setSelectedMonths] = useState<string[]>(MONTH_LIST);
  const [totalTimeListByMonth, setTotalTimeListByMonth] = useState<number[]>([]);
  const [totalTimeOfMonth, setTotalTimeOfMonth] = useState<number>(0);
  const { timeTrackerSessions } = useExtractTimeTrackerInfo();

  useEffect(() => {
    const _totalTimeMap: TotalTimeMap = {};
    const buildKey = (date: number) => moment.unix(date).format('DD-MM-YYYY');
    /** Gather total time associated with date */
    for (const session of timeTrackerSessions) {
      const _trackedTabs = convertPrimitiveTrackedTabsToJSON(session.trackedTabs);
      const _timeTrackSheet = handleCollectTimeTrackSheet(_trackedTabs, 'host');
      const totalTimeValue = collectTotalTimeFromTimeSheet(_timeTrackSheet);
      const key = buildKey(session.date);
      _totalTimeMap[key] = totalTimeValue;
    }
    /** Gather total time in a list of number */
    let _totalTimeByMonth = 0;
    const _totalTimeList: number[] = [];
    const [currentYear, currentMonth] = [new Date().getFullYear(), new Date().getMonth()];
    for (const date of getAllDatesOfMonth(currentYear, currentMonth)) {
      const totalTimeDataPoint = _totalTimeMap[buildKey(dateToUnix(date))] || 0;
      _totalTimeList.push(totalTimeDataPoint);
      _totalTimeByMonth += totalTimeDataPoint;
    }
    setTotalTimeListByMonth(_totalTimeList);
    setTotalTimeOfMonth(_totalTimeByMonth);
  }, [timeTrackerSessions]);

  return {
    totalTimeOfMonth,
    totalTimeListByMonth,
    selectedMonths,
    setSelectedMonths,
  };
};
