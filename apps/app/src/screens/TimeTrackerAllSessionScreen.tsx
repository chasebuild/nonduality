import React, { useMemo } from 'react';
import { useHistory } from 'react-router';

import { Card } from 'antd';

import { LoadableContainer, SplashScreen, TimeTrackerSessionCard } from '@/components';
import TimelessSessionLineChart from '@/components/timeless-sessions-line-chart';
import { MIDDLE_STYLE } from '@/constants';
import { TimeTrackerSession } from '@/gql/graphql';
import { useTimeTrackerStore } from '@/stores';

type Props = any;

const TimeTrackerAllSessionScreen = (props: Props) => {
  const history = useHistory();
  const { userTimeTrackerInfo, timeTrackerLoading } = useTimeTrackerStore();
  const timeTrackerSessions = useMemo<TimeTrackerSession[]>(() => {
    return [...userTimeTrackerInfo.time_tracker_sessions].sort(
      (sessionA, sessionB) => sessionB?.date - sessionA?.date
    );
  }, [userTimeTrackerInfo]);

  const handleOnCardClicked = (session: TimeTrackerSession) => {
    history.push(`/time-tracker/sessions/${session.id}`);
  };

  return (
    <LoadableContainer isLoading={timeTrackerLoading} loadComponent={<SplashScreen />}>
      <div>
        <Card>
          <TimelessSessionLineChart />
        </Card>
        <div style={{ ...MIDDLE_STYLE, justifyContent: 'space-between', padding: '10px 0px' }}>
          <h2>Your sessions ({timeTrackerSessions.length})</h2>
        </div>
        <div
          style={{
            padding: '20px 20px',
            flexWrap: 'wrap',
            ...MIDDLE_STYLE,
          }}>
          {timeTrackerSessions.map(timeTrackerSession => (
            <TimeTrackerSessionCard
              key={timeTrackerSession.id}
              style={{ margin: 5 }}
              session={timeTrackerSession}
              onClick={handleOnCardClicked}
            />
          ))}
        </div>
      </div>
    </LoadableContainer>
  );
};

export default TimeTrackerAllSessionScreen;
