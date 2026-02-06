import React, { useEffect, useState } from 'react';
import { TbNote, TbNoteOff } from 'react-icons/tb';

import { Button, Tabs, TabsProps, Tooltip } from 'antd';

import { MIDDLE_STYLE } from '@/constants';
import { Repository } from '@/gql/graphql';
import {
  useBreakpoint,
  useKeyComboEvent,
  useRepositoryContext,
  useRepositoryEditorActions,
} from '@/hooks';
import { ViewMode, useDrawerStore, useModalStore } from '@/stores';

import { RepositorySettingTab } from '..';
import ContextMenuProvider from '../context-menu-provider';
import RepositoryCardView from '../repository-card-view';
import RepositoryCollapsibleReadmeView from '../repository-collapsible-readme-view';
import RepositoryPageView from '../repository-page-view';
import RepositoryTableView from '../repository-table-view';

type Props = {
  readmeContent: string | undefined;
  bannerImage: string | undefined;
  repository: Repository | null | undefined;
};

enum RepositoryNavigationTab {
  Page = 'page',
  Settings = 'settings',
  Tabs = 'tabs',
}

const RepositoryLayoutContent = ({ readmeContent, bannerImage, repository }: Props) => {
  const { isTablet } = useBreakpoint();
  const [tab, setTab] = useState<string>(
    isTablet ? RepositoryNavigationTab.Page : RepositoryNavigationTab.Tabs
  );
  const [pageVisible, setPageVisible] = useState<boolean>(true);
  const values = useRepositoryContext();
  const {
    handleCreateNewWindow,
    handlePinTabs,
    handleOpenTabs,
    handleRemoveTabs,
    handleSmartGrouping,
    handleSelectAll,
    handleDeselectAll,
    handleUnpinTabs,
  } = useRepositoryEditorActions();
  const { modalName } = useModalStore();
  const { drawerName } = useDrawerStore();

  const handleTabChanged = (newTab: string) => {
    setTab(newTab);
  };

  const handleViewPage = () => {
    setPageVisible(true);
  };

  const handleHidePage = () => {
    setPageVisible(false);
  };

  useKeyComboEvent(
    [
      e => e.key === 'N',
      e => e.key === 'o',
      e => e.metaKey && e.key === 'a',
      e => e.key === 'Escape',
      e => e.key === 'D',
      e => e.key === 'g',
      e => e.key === '[',
      e => e.key === ']',
    ],
    [
      handleCreateNewWindow,
      () => handleOpenTabs(undefined),
      handleSelectAll,
      handleDeselectAll,
      handleRemoveTabs,
      handleSmartGrouping,
      handlePinTabs,
      handleUnpinTabs,
    ],
    !!modalName || !!drawerName
  );

  useEffect(() => {
    setPageVisible(!!readmeContent);
  }, [readmeContent]);
  const items: TabsProps['items'] = isTablet
    ? [
        ...(readmeContent
          ? [
              {
                key: RepositoryNavigationTab.Page,
                label: `Page`,
                children: <RepositoryPageView content={readmeContent} bannerImage={bannerImage} />,
              },
            ]
          : []),
        {
          key: RepositoryNavigationTab.Tabs,
          label: `Resources`,
          children: (
            <React.Fragment>
              {values.viewMode === ViewMode.TableMode && <RepositoryTableView />}
              {values.viewMode === ViewMode.CardMode && (
                <RepositoryCardView repository={repository} />
              )}
            </React.Fragment>
          ),
        },
        {
          key: RepositoryNavigationTab.Settings,
          label: `Settings`,
          children: <RepositorySettingTab repository={repository} />,
        },
      ]
    : [
        {
          key: RepositoryNavigationTab.Tabs,
          label: `Resources`,
          children: (
            <RepositoryCollapsibleReadmeView
              bannerImage={bannerImage}
              pageVisible={pageVisible}
              content={readmeContent}>
              <React.Fragment>
                {values.viewMode === ViewMode.TableMode && (
                  <RepositoryTableView actionable isForceMobile={pageVisible} />
                )}
                {values.viewMode === ViewMode.CardMode && (
                  <RepositoryCardView repository={repository} />
                )}
              </React.Fragment>
            </RepositoryCollapsibleReadmeView>
          ),
        },
        {
          key: RepositoryNavigationTab.Settings,
          label: `Settings`,
          children: <RepositorySettingTab repository={repository} />,
        },
      ];
  return (
    <ContextMenuProvider offsetX={0} offsetY={0}>
      <Tabs
        tabBarExtraContent={{
          right:
            !!readmeContent &&
            !isTablet &&
            (pageVisible ? (
              <Tooltip title="Hide page">
                <Button onClick={handleHidePage} style={{ ...MIDDLE_STYLE }}>
                  <TbNoteOff />
                </Button>
              </Tooltip>
            ) : (
              <Tooltip title="View page">
                <Button onClick={handleViewPage} style={{ ...MIDDLE_STYLE }}>
                  <TbNote />
                </Button>
              </Tooltip>
            )),
        }}
        defaultActiveKey={tab}
        items={items}
        onChange={handleTabChanged}
      />
    </ContextMenuProvider>
  );
};

export default RepositoryLayoutContent;
