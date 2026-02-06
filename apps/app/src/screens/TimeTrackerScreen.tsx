/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';
import { useParams } from 'react-router';

import { Content } from 'antd/es/layout/layout';

import { Layout } from 'antd';

import { LoadableContainer, TimeTrackerAppBar } from '@/components';
import BrowserNotCompatible from '@/components/jumbotrons/browser-not-compatible';
import { GLOBAL_THEME_COLOR } from '@/constants';
import { TimeTrackerAppRoutes } from '@/models';
import { useAuthStore, useModalStore } from '@/stores';
import { isChromeCompatible } from '@/utils';

import ProPlanRequiredScreen from './ProPlanRequiredScreen';
import TimeTrackerActiveSessionScreen from './TimeTrackerActiveSessionScreen';
import TimeTrackerAllSessionScreen from './TimeTrackerAllSessionScreen';
import TimeTrackerGoalSettingScreen from './TimeTrackerGoalSettingScreen';
import TimeTrackerSettingScreen from './TimeTrackerSettingScreen';

type Props = any;

const TimeTrackerScreen = (props: Props) => {
  const { openModal } = useModalStore();
  const { user, plan } = useAuthStore();
  const { tabLensTabName } = useParams<{
    tabLensTabName: TimeTrackerAppRoutes;
  }>();

  useEffect(() => {
    if (plan === 'starter') {
      openModal('subscriptionModal');
    }
  }, [plan]);

  return (
    <LoadableContainer isLoading={plan === 'starter'} loadComponent={<ProPlanRequiredScreen />}>
      <LoadableContainer isLoading={!isChromeCompatible} loadComponent={<BrowserNotCompatible />}>
        <React.Fragment>
          <Layout>
            {user && <TimeTrackerAppBar />}
            <Content
              style={{
                padding: '20px 30px',
                background: GLOBAL_THEME_COLOR.$secondary_color,
                paddingBottom: 100,
              }}>
              {
                {
                  landing: <TimeTrackerGoalSettingScreen />,
                  active: <TimeTrackerActiveSessionScreen />,
                  sessions: <TimeTrackerAllSessionScreen />,
                  settings: <TimeTrackerSettingScreen />,
                }[tabLensTabName]
              }
            </Content>
          </Layout>
        </React.Fragment>
      </LoadableContainer>
    </LoadableContainer>
  );
};

export default TimeTrackerScreen;
