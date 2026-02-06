import React from 'react';
import { CgChevronLeft } from 'react-icons/cg';
import { useHistory } from 'react-router';

import { Button, Layout, Space } from 'antd';
import moment from 'moment';

import { ANT_DESIGN_THEME, MIDDLE_STYLE } from '@/constants';
import { TimeTrackerSession } from '@/gql/graphql';

import TimeTrackerModeTag from '../time-tracker-mode-tag';

type Props = { session: TimeTrackerSession };

const TimeTrackerSessionAppBar = ({ session }: Props) => {
  const history = useHistory();
  const handleViewAllSessions = () => {
    history.push('/time-tracker/sessions');
  };
  return (
    <Layout.Header
      style={{
        ...MIDDLE_STYLE,
        padding: '10px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: `1px solid ${ANT_DESIGN_THEME.token?.colorBorder}`,
        boxShadow: 'rgba(149, 157, 165, 0.065) 0px 8px 24px !important',
      }}>
      <Button style={MIDDLE_STYLE} onClick={handleViewAllSessions}>
        <CgChevronLeft style={{ marginRight: 10 }} /> View all sessions
      </Button>
      <Space style={{ ...MIDDLE_STYLE }} size={20}>
        <h2>{moment.unix(session.date).format('DD-MM-YYYY')}</h2>
        <TimeTrackerModeTag productivityMode={session.mode} />
      </Space>
    </Layout.Header>
  );
};

export default TimeTrackerSessionAppBar;
