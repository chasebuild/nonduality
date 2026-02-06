/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';

import { Content } from 'antd/es/layout/layout';

import { Layout } from 'antd';

import {
  KeyboardShortcutContainer,
  LoadableContainer,
  SplashScreen,
  TabManagerAppBar,
  TabManagerColumnView,
  TabManagerTableView,
} from '@/components';
import { GLOBAL_THEME_COLOR } from '@/constants';
import { useBreakpoint, useBrowsingEventOnMount } from '@/hooks';
import { useBrowserDevService } from '@/hooks/useBrowserDevService';
import { ViewMode, useRepositoryTabStore, useTabManagerStore, useWindowStore } from '@/stores';
import {
  buildTreeInPlace,
  convertWindowTabGroupsToDirectory,
  convertWindowTabToRepositoryTab,
  fetchTabGroups,
  isChromeCompatible,
  sanitizeWindowTabs,
} from '@/utils';

import BrowserNotCompatible from '../jumbotrons/browser-not-compatible';
import ExtensionNotInstalled from '../jumbotrons/extension-not-installed';

type Props = any;

const TabManagerLayout = (props: Props) => {
  const { isTablet } = useBreakpoint();
  const { data } = useBrowsingEventOnMount([
    'ON_TAB_MANAGER_MOVED',
    'ON_TAB_MANAGER_CREATED',
    'ON_TAB_MANAGER_DELETE',
  ]);
  const browserDevService = useBrowserDevService();
  const { getLocalPinnedTabs } = useRepositoryTabStore();
  const [loading, setLoading] = useState(true);
  const { setMultiverseTreeNodes, viewMode } = useTabManagerStore();
  const { windows } = useWindowStore();
  const { fetchWindows } = useWindowStore();

  const handleFetch = async () => {
    await fetchWindows(browserDevService);
    await getLocalPinnedTabs();
  };

  useEffect(() => {
    const init = async () => {
      await handleFetch();
    };
    init();
  }, []);

  useEffect(() => {
    const eventHandler = async () => {
      if (!data) return;
      await fetchWindows(browserDevService);
    };
    eventHandler();
  }, [data]);

  /** Handle glitch */
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 200);
  }, []);

  useEffect(() => {
    const init = async () => {
      for (const window of windows) {
        if (!window.id) continue;
        const tabGroups = await fetchTabGroups(window, browserDevService);
        const tabs = sanitizeWindowTabs(window);
        const convertedTabs = convertWindowTabToRepositoryTab(tabs);
        const directories = convertWindowTabGroupsToDirectory(tabGroups);
        const tree = buildTreeInPlace(convertedTabs, directories);
        setMultiverseTreeNodes(window.id, tree);
      }
    };
    init();
  }, [windows]);

  // useGrantPermissionEvent(() => windows.length !== 0, [windows], 'history', 'tab_manager');

  return (
    <LoadableContainer isLoading={loading} loadComponent={<SplashScreen />}>
      <LoadableContainer
        isLoading={windows.length === 0}
        loadComponent={isChromeCompatible ? <ExtensionNotInstalled /> : <BrowserNotCompatible />}>
        <Layout style={{ minHeight: '100%' }}>
          <TabManagerAppBar />
          <Content
            style={{
              height: '100%',
              marginTop: isTablet ? 0 : 70,
              overflow: 'auto',
              background: GLOBAL_THEME_COLOR.$secondary_color,
            }}>
            <div style={{ marginTop: 20 }}>
              {!isTablet && (
                <div style={{ margin: '40px 0px 20px 0px' }}>
                  <span style={{ color: GLOBAL_THEME_COLOR.$dark_text_color, marginRight: 50 }}>
                    Select all tabs{' '}
                    <KeyboardShortcutContainer style={{ marginLeft: 20 }} keys={['⌘', 'a']} />
                  </span>
                  <span style={{ color: GLOBAL_THEME_COLOR.$dark_text_color }}>
                    Deselect tabs{' '}
                    <KeyboardShortcutContainer style={{ marginLeft: 20 }} keys={['ESC']} />
                  </span>
                </div>
              )}
              {viewMode === ViewMode.ColumnMode && <TabManagerColumnView />}
              {viewMode === ViewMode.TableMode && <TabManagerTableView />}
            </div>
          </Content>
        </Layout>
      </LoadableContainer>
    </LoadableContainer>
  );
};

export default TabManagerLayout;
