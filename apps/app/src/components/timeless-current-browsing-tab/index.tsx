import React, { useMemo } from 'react';

import { Card } from 'antd';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { TimeTrackerEngineState } from '@/gql/graphql';
import { useTimeMachineContext } from '@/hooks';
import { getURLOrigin, maybeZero, renderTime } from '@/utils';

import TimeTrackerActiveTab from '../time-tracker-active-tab';
import TimeTrackerButton from '../time-tracker-button';

type Props = any;

const TimelessCurrentBrowsingTab = (props: Props) => {
  const { engineState, currentBrowsingTab, realtimeUrlHostTimeTrack } = useTimeMachineContext();

  const host = useMemo(() => getURLOrigin(currentBrowsingTab?.url as any), [currentBrowsingTab]);
  return (
    <Card>
      <TimeTrackerActiveTab />
      <div
        style={{
          ...MIDDLE_STYLE,
          justifyContent: 'space-between',
          marginTop: 10,
        }}>
        <div
          style={{
            fontWeight: 'bold',
            color: GLOBAL_THEME_COLOR.$dark_highlight_color,
          }}>
          {renderTime(maybeZero(realtimeUrlHostTimeTrack[host]?.value))}
        </div>
        <TimeTrackerButton />
      </div>
      {engineState === TimeTrackerEngineState.Offline && (
        <p>Session is interrupted. Please turn "Tracking On" to continue time tracking</p>
      )}
    </Card>
  );
};

export default TimelessCurrentBrowsingTab;
