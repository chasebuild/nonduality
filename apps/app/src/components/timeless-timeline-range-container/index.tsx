/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo, useState } from 'react';

import { FieldTimeOutlined } from '@ant-design/icons';
import { Button, Select } from 'antd';
import _ from 'lodash';
import moment from 'moment';

import { MIDDLE_STYLE } from '@/constants';
import { useTimeMachineContext } from '@/hooks';
import { BrowsingTabTask, TaskEventType } from '@/models';
import { generateHSLColor, getURLOrigin, unixToDate } from '@/utils';
import { TimePeriod, getTimePeriodRange, sortAndCoalesceTabs } from '@/utils/time-tracker.util';

import TimelessTimelineRangeSlider from '../timeless-timeline-range-slider';

type Props = any;

const TimelessTimelineRangeContainer = (props: Props) => {
  const {
    preview,
    engineState,
    rawTrackedTabs,
    sessionDate,
    realtimePointer,
    selectedTimePeriod,
    sessionStartTime,
    sessionEndTime,
    selectedRange,
    selectedRangeEnabled,
    setSelectedRange,
    setSelectedRangeEnabled,
    setSelectedTimePeriod,
  } = useTimeMachineContext();
  const [timePeriod, setTimePeriod] = useState<TimePeriod>(TimePeriod.LastHour);

  const handleOnChangeCallback = data => {
    setSelectedRange(data);
  };

  const handleSelectRange = () => {
    setSelectedRangeEnabled(!selectedRangeEnabled);
  };

  const onTimePeriodChanged = value => {
    setTimePeriod(value);
  };

  const rangeTrackedTabs = useMemo(() => {
    const range: {
      range: [Date, Date];
      color: string;
      startTab: BrowsingTabTask;
      endTab: BrowsingTabTask | undefined;
    }[] = [];
    sortAndCoalesceTabs(
      _.cloneDeep(rawTrackedTabs),
      (startTab, endTab) => {
        if (startTab.url && startTab.type !== TaskEventType.Interupt) {
          const endTimestamp = endTab ? unixToDate(endTab.timestamp) : moment().toDate();
          range.push({
            startTab,
            endTab,
            range: [unixToDate(startTab.timestamp), endTimestamp],
            color: generateHSLColor(getURLOrigin(startTab.url || '')),
          });
        }
      },
      'dsc'
    );
    return range;
  }, [rawTrackedTabs, realtimePointer, engineState]);

  useEffect(() => {
    const _timePeriod = getTimePeriodRange(
      sessionDate,
      sessionStartTime,
      sessionEndTime,
      timePeriod
    );
    setSelectedTimePeriod(_timePeriod);
  }, [timePeriod, sessionStartTime, sessionEndTime]);

  useEffect(() => {
    setTimePeriod(TimePeriod.EntireDay);
  }, [preview]);

  return (
    <div style={{ marginTop: 10, padding: '0px 10px' }}>
      <TimelessTimelineRangeSlider
        selectedEnable={selectedRangeEnabled}
        selectedInterval={selectedTimePeriod}
        timelineInterval={selectedTimePeriod}
        intervals={rawTrackedTabs.length >= 1 ? rangeTrackedTabs : []}
        onChangeCallback={handleOnChangeCallback}
      />
      <div style={{ ...MIDDLE_STYLE, justifyContent: 'flex-end', marginTop: 10 }}>
        {selectedRangeEnabled && selectedRange && (
          <div style={{ marginRight: 10 }}>
            From{' '}
            <span style={{ fontWeight: 'bold' }}>{moment(selectedRange[0]).format('HH:mm')}</span>{' '}
            {''}
            to{' '}
            <span style={{ fontWeight: 'bold' }}>{moment(selectedRange[1]).format('HH:mm')}</span>
          </div>
        )}
        <Button onClick={handleSelectRange}>
          <FieldTimeOutlined /> Range {selectedRangeEnabled ? 'OFF' : 'ON'}
        </Button>
        <Select
          style={{ marginLeft: 20, width: 150 }}
          value={timePeriod}
          onChange={onTimePeriodChanged}
          defaultValue={TimePeriod.LastHour}
          options={Object.keys(TimePeriod).map(timeOption => ({
            label: TimePeriod[timeOption],
            value: TimePeriod[timeOption],
          }))}
        />
      </div>
    </div>
  );
};

export default TimelessTimelineRangeContainer;
