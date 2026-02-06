import React, { useMemo } from 'react';

import { Badge, Col, Row } from 'antd';
import moment from 'moment';
import Browser from 'webextension-polyfill';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE, TIME_TRACKER_PLUGINS } from '@/constants';
import { RepositoryTab } from '@/gql/graphql';
import { useBreakpoint, useTimeMachineContext } from '@/hooks';
import { TreeNode, UnionTab } from '@/models';
import { useRepositoryTabStore } from '@/stores';
import { getURLHost, getURLOrigin, renderTime, shortenString } from '@/utils';

import GreedyWrapperContainer from '../greedy-wrapper-container';
import PinTabButton from '../pin-tab-button';
import WindowTabIcon from '../window-tab-icon';

type Props = {
  id?: string;
  windowTab: UnionTab;
  actionable?: boolean;
  plugins?: string[];
  ref?: any;
  style?: React.CSSProperties;
  isSelected?: boolean;
  onRightClick?: (treeItem: TreeNode) => void;
  onClick?: (event: React.MouseEvent<HTMLDivElement, MouseEvent>, windowTab: RepositoryTab) => void;
  isForceMobile?: boolean;
};

const WindowTabItem = ({
  id,
  ref,
  actionable,
  windowTab,
  onClick,
  onRightClick,
  isSelected,
  isForceMobile,
  style,
  plugins = [],
  ...props
}: Props) => {
  const { isTablet: isMediaTablet, isMobile } = useBreakpoint();
  const isTablet = useMemo(() => isMediaTablet || isForceMobile, [isMediaTablet, isForceMobile]);
  const { pinnedMap } = useRepositoryTabStore();
  const isUnloaded = useMemo(
    () => (windowTab as Browser.Tabs.Tab).status === 'unloaded',
    [windowTab]
  );
  const lastAccessedTimestamp = useMemo(
    () => (windowTab.lastAccessed ? moment.unix(windowTab.lastAccessed / 1000) : undefined),
    [windowTab.lastAccessed]
  );
  const handleOnContextMenu = () => {
    return (
      onRightClick &&
      onRightClick({
        type: 'tab',
        value: windowTab,
      })
    );
  };

  const handleItemClicked = event => {
    event.stopPropagation();
    return isMobile ? window.open(windowTab.url) : onClick && onClick(event, windowTab as any);
  };

  /** Time tracker integrated */
  const timeMachineContext = useTimeMachineContext();
  const tabTime = useMemo(
    () =>
      timeMachineContext?.realtimeUrlHostTimeTrack?.[getURLOrigin(windowTab.url || '')]?.value || 0,
    [timeMachineContext?.realtimeUrlHostTimeTrack, windowTab]
  );
  const timeTrackerIntegrated = useMemo(() => plugins.includes(TIME_TRACKER_PLUGINS), [plugins]);

  return (
    <GreedyWrapperContainer
      condition={timeTrackerIntegrated && tabTime > 0}
      wrapper={children => (
        <Badge.Ribbon
          text={`${renderTime(tabTime)}`}
          placement="start"
          color={GLOBAL_THEME_COLOR.$highlight_color}>
          {children}
        </Badge.Ribbon>
      )}>
      <div
        onContextMenu={handleOnContextMenu}
        ref={ref}
        {...props}
        style={{ cursor: 'pointer', ...style }}>
        <Row
          id={id}
          className={`window-tab-item ${isSelected ? 'window-tab-item-selected' : ''} ${
            isUnloaded ? 'window-tab-item-unloaded' : ''
          }`}
          style={{ textAlign: 'left', ...MIDDLE_STYLE }}
          gutter={isTablet ? 10 : 20}
          onClick={handleItemClicked}>
          <Col span={!isTablet ? 1 : 3}>
            <WindowTabIcon windowTab={windowTab} />
          </Col>
          {!isTablet && (
            <Col span={actionable ? 15 : 16}>
              <div style={{ wordBreak: 'break-all', fontSize: 12.5 }}>
                {shortenString(windowTab.title as any, 100)}
              </div>
            </Col>
          )}
          <Col span={isTablet ? 21 : 4}>
            <div
              style={{
                fontSize: 12.5,
                wordBreak: 'break-word',
              }}>
              {isTablet && (
                <div style={{ wordBreak: 'break-all', fontSize: 12 }}>
                  {shortenString(windowTab.title as any, 30)}
                </div>
              )}
              <div className="tab-href">
                {shortenString(getURLHost(windowTab.url || 'Unknown'), 50)}
              </div>
            </div>
          </Col>
          {!isTablet && (
            <React.Fragment>
              <Col span={3}>
                {lastAccessedTimestamp && (
                  <div style={{ fontSize: 12, wordBreak: 'break-word' }}>
                    <div className="tab-href">
                      {windowTab.lastAccessed
                        ? moment().unix() - (windowTab.lastAccessed as any) / 1000 > 60 * 60 * 24
                          ? lastAccessedTimestamp.format('DD/MM HH:mm A')
                          : lastAccessedTimestamp.fromNow()
                        : '--'}
                    </div>
                  </div>
                )}
              </Col>
            </React.Fragment>
          )}
          {!isTablet && actionable && (
            <Col span={1}>
              <PinTabButton
                pinned={pinnedMap[windowTab.id as any]}
                repositoryTab={{
                  favIconUrl: windowTab.favIconUrl as any,
                  id: windowTab.id as any,
                  pinned: [],
                  title: windowTab.title as any,
                  url: windowTab.url as any,
                  description: '',
                  labels: [],
                }}
              />
            </Col>
          )}
        </Row>
      </div>
    </GreedyWrapperContainer>
  );
};

export default WindowTabItem;
