/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo } from 'react';
import { useParams } from 'react-router';

import { Alert, Layout } from 'antd';

import { GLOBAL_THEME_COLOR } from '@/constants';
import { useBreakpoint, useKeyComboEvent, useSnapAction, useURLQuery } from '@/hooks';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import {
  DashboardScreen,
  ExploreScreen,
  GettingStartedScreen,
  PinnedScreen,
  ScheduleScreen,
  SettingScreen,
} from '@/screens/.';
import { useAuthStore, useDrawerStore, useModalStore } from '@/stores';
import { AppRoutes } from '@/utils/.';

import ActiveTimeMachineProvider from '../active-time-machine-provider';
import BookmarkAppExtension from '../app-extensions/extensions/app:bookmark';
import WebSearchAppExtension from '../app-extensions/extensions/app:web-search';
import AppBar from '../appbar';
import DrawerContainer from '../drawers/DrawerContainer';
import LeftSider from '../left-sider';
import { ModalContainer } from '../modals';
import TimeTrackerFloatingWidget from '../time-tracker-floating-widget';
import TimeTrackerRouter from '../time-tracker-router';
import UserRouter from '../user-router';

/** Routers */
import WorkspaceRouter from '../workspace-router';

const screens: Record<AppRoutes, any> = {
  home: <GettingStartedScreen />,
  'time-tracker': <TimeTrackerRouter />,
  dashboard: <DashboardScreen />,
  schedule: <ScheduleScreen />,
  workspace: <WorkspaceRouter />,
  bookmark: <BookmarkAppExtension />,
  'web-search': <WebSearchAppExtension />,
  pinned: <PinnedScreen />,
  explore: <ExploreScreen />,
  user: <UserRouter />,
  setting: <SettingScreen />,
};

const { Content } = Layout;

type Props = Record<string, any>;

const DashboardLayout: React.FC = (props: Props) => {
  useSnapAction();
  const query = useURLQuery();
  const { isTablet } = useBreakpoint();
  const { modalName } = useModalStore();
  const { drawerName } = useDrawerStore();
  const { user, loadingUser, setCollapseSider, collapseSider } = useAuthStore();
  const { openModal } = useModalStore();
  const { navigate } = useAppNavigation();
  const { tabName } = useParams<{ tabName: AppRoutes }>();
  const redirectRoute = useMemo(() => query.get('redirect'), [query]);

  useKeyComboEvent(
    [e => e.key === 'Enter', e => e.key === '/', e => e.key === '`', e => e.key === '?'],
    [
      () =>
        openModal('snapActionModal', {
          notTriggerRemember: true,
        }),
      () => openModal('superSearch'),
      () => setCollapseSider(!collapseSider),
      () => openModal('userHelpModal'),
    ],
    !!modalName || !!drawerName
  );

  useEffect(() => {
    if (!screens[tabName]) {
      navigate(user ? 'home' : 'dashboard');
    }
  }, [tabName, user]);

  useEffect(() => {
    if (redirectRoute === 'subscription') {
      openModal('subscriptionModal');
    }
  }, [redirectRoute]);

  return (
    <ActiveTimeMachineProvider>
      <Layout style={{ height: '100vh', overflow: 'hidden' }}>
        {!user && !loadingUser && (
          <Alert
            banner
            style={{
              backgroundColor: GLOBAL_THEME_COLOR.$background_color,
              borderBottom: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
            }}
            message={'You are using TabHub in offline mode. Sign in to access all feature'}
          />
        )}
        <AppBar />
        <Layout>
          {!isTablet && <LeftSider />}
          <Content
            style={{
              height: tabName === 'time-tracker' ? '100vh' : '91vh',
              overflow: 'auto',
              paddingBottom: tabName === 'time-tracker' ? 0 : 100,
              background: GLOBAL_THEME_COLOR.$secondary_color,
            }}>
            {screens[tabName] || <React.Fragment>No route found</React.Fragment>}
            {tabName !== 'time-tracker' && <TimeTrackerFloatingWidget />}
          </Content>
        </Layout>
      </Layout>
      <DrawerContainer />
      <ModalContainer />
    </ActiveTimeMachineProvider>
  );
};

export default DashboardLayout;
