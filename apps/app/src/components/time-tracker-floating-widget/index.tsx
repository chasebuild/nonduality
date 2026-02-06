/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';
import { BsFillPlayFill, BsPauseFill } from 'react-icons/bs';

import Lottie from 'lottie-react';

import { TimeTrackerLoadingFile } from '@/animations';
import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { TimeTrackerEngineState } from '@/gql/graphql';
import { useExtractTimeTrackerInfo, useTimeMachineContext } from '@/hooks';
import { convertSecondsToTime } from '@/utils';
import { TimePeriod, getTimePeriodRange } from '@/utils/time-tracker.util';

import TimeTrackerActiveTab from '../time-tracker-active-tab';

type Props = any;

const style: Record<string, React.CSSProperties> = {
  FloatingButton: {
    ...MIDDLE_STYLE,
    position: 'absolute',
    bottom: 0,
    zIndex: 100,
    backdropFilter: 'blur(5px)',
    backgroundColor: GLOBAL_THEME_COLOR.$glassy_background_color,
    border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
    padding: '10px 20px',
    borderRadius: 30,
    margin: '20px 20px',
    width: 'fit-content',
    boxShadow: 'rgba(99, 99, 99, 0.1) 0px 2px 8px 0px',
  },
  CircularButton: {
    ...MIDDLE_STYLE,
    width: 70,
    fontSize: 20,
    aspectRatio: '1/1',
    borderRadius: '50%',
    border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
    marginRight: 20,
    boxShadow: 'rgba(99, 99, 99, 0.1) 0px 2px 8px 0px',
    color: 'white',
    cursor: 'pointer',
  },
};

const TimeTrackerFloatingWidget = (props: Props) => {
  const { timeTrackerSetting } = useExtractTimeTrackerInfo();
  const {
    sessionDate,
    sessionEndTime,
    sessionStartTime,
    realtimeTotalTime,
    trackedTabs,
    engineState,
    setEngineState,
    setSelectedTimePeriod,
  } = useTimeMachineContext();

  const handlePauseTimeTracker = () => {
    setEngineState(TimeTrackerEngineState.Offline);
  };

  const handlePlayTimeTracker = () => {
    setEngineState(TimeTrackerEngineState.Running);
  };

  useEffect(() => {
    const _timePeriod = getTimePeriodRange(
      sessionDate,
      sessionStartTime,
      sessionEndTime,
      TimePeriod.EntireDay
    );
    setSelectedTimePeriod(_timePeriod);
  }, [sessionStartTime, sessionEndTime]);

  return (
    <div
      style={{
        ...style.FloatingButton,
        display: !timeTrackerSetting?.widget_enabled ? 'none' : 'flex',
      }}>
      {trackedTabs.length > 0 && (
        <React.Fragment>
          {engineState === TimeTrackerEngineState.Running ? (
            <div
              onClick={handlePauseTimeTracker}
              style={{
                ...style.CircularButton,
                backgroundColor: GLOBAL_THEME_COLOR.$in_progress_color,
              }}>
              <BsPauseFill />
            </div>
          ) : (
            <div
              onClick={handlePlayTimeTracker}
              style={{
                ...style.CircularButton,
                backgroundColor: GLOBAL_THEME_COLOR.$success_color,
              }}>
              <BsFillPlayFill />
            </div>
          )}
          <div style={{ fontWeight: 'bold', fontSize: 20, marginRight: 20 }}>
            {convertSecondsToTime(parseInt(realtimeTotalTime.toString()))}
          </div>
          <TimeTrackerActiveTab />
        </React.Fragment>
      )}
      {trackedTabs.length === 0 && (
        <div onClick={handlePauseTimeTracker} style={{}}>
          <Lottie
            style={{
              height: 100,
              width: 100,
              position: 'absolute',
              bottom: -30,
              left: -30,
              right: 0,
            }}
            animationData={TimeTrackerLoadingFile}
          />
          <span
            style={{ marginLeft: 40, fontSize: 15, color: GLOBAL_THEME_COLOR.$dark_text_color }}>
            Time Tracker is ready! Start browsing...
          </span>
        </div>
      )}
    </div>
  );
};

export default TimeTrackerFloatingWidget;
