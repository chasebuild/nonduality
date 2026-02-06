/* eslint-disable react-hooks/exhaustive-deps */
import React, { useMemo } from 'react';
import { useHistory, useParams } from 'react-router';

import { LoadingOutlined } from '@ant-design/icons';
import { Menu, MenuProps } from 'antd';
import { MenuClickEventHandler } from 'rc-menu/lib/interface';

import { ICON_REGISTRY, LOCAL_WORKSPACE_ID, MIDDLE_STYLE } from '@/constants';
import {
  useAppNavigation,
  useBreakpoint,
  useLoadWorkspaceById,
  useLoadWorkspaceRepositories,
} from '@/hooks';
import { useAuthStore, useDrawerStore } from '@/stores';
import { AppRoutes, getNavigationItem } from '@/utils';

import RepositoryNavigationItem from '../repository-navigation-item';

type Props = any;

const NavigationMenu = (props: Props) => {
  const history = useHistory();
  const { user, collapseSider } = useAuthStore();
  const { workspace, isLoading: isWorkspaceLoading } = useLoadWorkspaceById(
    user?.selected_workspace || LOCAL_WORKSPACE_ID
  );
  const { repositories, isLoading: isRepositoryLoading } = useLoadWorkspaceRepositories(
    user?.selected_workspace || LOCAL_WORKSPACE_ID
  );
  const { closeDrawer } = useDrawerStore();
  const { isTablet } = useBreakpoint();
  const { tabName } = useParams<{ tabName: AppRoutes }>();
  const { navigate } = useAppNavigation();

  const handleNavigation: MenuClickEventHandler = info => {
    navigate(info.key as any);
    closeDrawer();
  };

  const NavigationItems: MenuProps['items'] = [
    getNavigationItem<AppRoutes>('Home', 'home', false, ICON_REGISTRY.HOME),
  ];

  const TimeTrackerNavigationItems: MenuProps['items'] = [
    getNavigationItem<AppRoutes>('Time Tracker', 'time-tracker', false, ICON_REGISTRY.TIME_TRACKER),
  ];

  const TabManagerNavigationItems: MenuProps['items'] = useMemo(
    () => [
      getNavigationItem<AppRoutes>('Tab Manager', 'dashboard', false, ICON_REGISTRY.TAB_MANAGER),
      getNavigationItem<AppRoutes>('Pin', 'pinned', false, ICON_REGISTRY.PIN),
      getNavigationItem<AppRoutes>(
        collapseSider ? '' : 'Bookmark',
        'bookmark',
        false,
        ICON_REGISTRY.BOOKMARK
      ),
    ],
    [collapseSider]
  );

  const repositoriesChunks = useMemo(
    () => [...repositories].sort((repoA, repoB) => repoB.updated_date - repoA.updated_date),
    [repositories]
  );

  const WorkspaceNavigationItems: MenuProps['items'] = useMemo(
    () => [
      !isTablet && repositoriesChunks.length > 0 && !collapseSider
        ? getNavigationItem<AppRoutes | any>(
            <div
              style={{ cursor: 'pointer', ...MIDDLE_STYLE, justifyContent: 'space-between' }}
              onClick={() => history.push('/workspace')}>
              <div style={{ ...MIDDLE_STYLE }}>
                <div style={{ marginRight: 10 }}>{ICON_REGISTRY.WORKSPACE}</div> Workspace{' '}
              </div>
              {(isWorkspaceLoading || isRepositoryLoading) && <LoadingOutlined />}
            </div>,
            undefined,
            false,
            ICON_REGISTRY.WORKSPACE,
            repositoriesChunks
              .slice(0, 5)
              .map(repository =>
                getNavigationItem<string>(
                  <RepositoryNavigationItem workspace={workspace} repository={repository} />,
                  `workspace/${workspace?.slug}/${repository.slug}`,
                  false
                )
              ),
            'group'
          )
        : getNavigationItem<AppRoutes>('Workspace', 'workspace', false, ICON_REGISTRY.WORKSPACE),
    ],
    [workspace, repositoriesChunks, collapseSider, history.location.pathname]
  );

  // const UtilitiesNavigationItems: MenuProps['items'] = [
  //   // getNavigationItem<AppRoutes>('Search on Web', 'web-search', false, ICON_REGISTRY.WEBSEARCH),
  //   // getNavigationItem<AppRoutes>('Explore', 'explore', false, ICON_REGISTRY.EXPLORE),
  //   // getNavigationItem<AppRoutes>('Setting', 'setting', false, ICON_REGISTRY.SETTING),
  // ];

  return (
    <React.Fragment>
      {[
        { key: 'navigation-items', items: NavigationItems },
        { key: 'time-tracker-navigation-items', items: TimeTrackerNavigationItems },
        { key: 'tab-manager-navigation-items', items: TabManagerNavigationItems },
        { key: 'workspace--navigation-items', items: WorkspaceNavigationItems },
      ].map(({ items, key }) => (
        <Menu
          key={key}
          className={isTablet ? '' : 'desktop-navigation'}
          mode={isTablet ? 'inline' : 'vertical'}
          onClick={handleNavigation}
          selectedKeys={[tabName]}
          items={items}
        />
      ))}
    </React.Fragment>
  );
};

export default NavigationMenu;
