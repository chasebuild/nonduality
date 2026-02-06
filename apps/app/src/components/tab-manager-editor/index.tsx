import React from 'react';

import { PushpinFilled, PushpinOutlined } from '@ant-design/icons';
import { Button, Space, Tooltip } from 'antd';

import { ICON_REGISTRY, MIDDLE_STYLE } from '@/constants';
import { useKeyComboEvent, useTabManagerEditorLoad, useTimeMachineContext } from '@/hooks';
import { useDrawerStore, useModalStore, useTabManagerStore } from '@/stores';

import IconContainer from '../icon-container';
import KeyboardKey from '../keyboard-key';

type Props = any;

const TabManagerEditor = (props: Props) => {
  const { modalName } = useModalStore();
  const { drawerName } = useDrawerStore();
  const { isTimeMachineReady } = useTimeMachineContext();
  const { timeTrackerIntegrated } = useTabManagerStore();
  const {
    collectedSelectedTabs,
    collectedTabs,
    suspending,
    handleDiscardTabs,
    handleCreateNewWindow,
    handleDeleteTab,
    handleDeselectAll,
    handleOpenTabs,
    handlePinTabs,
    handleRemoveDuplicate,
    handleSaveAllTabs,
    handleSelectAll,
    handleSortTreeNodes,
    handleToggleTimeTrackerIntegration,
    handleSmartGroupCollected,
    handleUnpinTabs,
    pinLoading,
  } = useTabManagerEditorLoad();

  useKeyComboEvent(
    [
      e => e.key === 's',
      e => e.key === 't',
      e => e.metaKey && e.key === 'a',
      e => e.key === 'Escape',
      e => e.key === 'D',
      e => e.key === 'g',
      e => e.key === '[',
      e => e.key === ']',
    ],
    [
      handleSaveAllTabs,
      handleToggleTimeTrackerIntegration,
      handleSelectAll,
      handleDeselectAll,
      handleDeleteTab,
      handleSmartGroupCollected,
      handlePinTabs,
      handleUnpinTabs,
    ],
    !!modalName || !!drawerName
  );

  return (
    <Space style={{ ...MIDDLE_STYLE, flexWrap: 'wrap' }}>
      <Button type="primary" className="btn-success" onClick={handleSaveAllTabs}>
        <span style={{ marginRight: 10 }}>💾</span> Save Tabs (
        {collectedSelectedTabs.length || collectedTabs.length} / {collectedTabs.length})
      </Button>
      {collectedSelectedTabs.length > 0 && (
        <Tooltip
          title={
            <div style={{ ...MIDDLE_STYLE }}>
              <span>Close Tabs</span>
              <KeyboardKey style={{ marginLeft: 20 }}>shift</KeyboardKey>+
              <KeyboardKey>d</KeyboardKey>
            </div>
          }>
          <Button onClick={handleDeleteTab} style={{ ...MIDDLE_STYLE }}>
            <IconContainer icon={ICON_REGISTRY.CLOSE_TABS} />
          </Button>
        </Tooltip>
      )}
      {collectedSelectedTabs.length > 0 && (
        <Tooltip title="Open in this window">
          <Button onClick={handleOpenTabs}>
            <IconContainer icon={ICON_REGISTRY.NEW_TABS} />
          </Button>
        </Tooltip>
      )}
      {collectedSelectedTabs.length > 0 && (
        <Tooltip title="Create new window">
          <Button onClick={handleCreateNewWindow}>
            <IconContainer icon={ICON_REGISTRY.OPEN_WINDOW} />
          </Button>
        </Tooltip>
      )}
      <Tooltip title="Remove duplicate">
        <Button onClick={handleRemoveDuplicate}>
          <IconContainer icon={ICON_REGISTRY.REMOVE_DUPLICATE} />
        </Button>
      </Tooltip>
      <Tooltip title="Suspend tabs">
        <Button loading={suspending} onClick={handleDiscardTabs}>
          <IconContainer icon={ICON_REGISTRY.SUSPEND_TABS} />
        </Button>
      </Tooltip>
      <Tooltip
        title={
          <div style={{ ...MIDDLE_STYLE }}>
            <span>View time tracked</span>
            <KeyboardKey style={{ marginLeft: 20 }}>t</KeyboardKey>
          </div>
        }>
        {isTimeMachineReady && (
          <Button
            type={timeTrackerIntegrated ? 'primary' : 'default'}
            onClick={handleToggleTimeTrackerIntegration}>
            ⏰
          </Button>
        )}
      </Tooltip>
      <Tooltip
        title={
          <div style={{ ...MIDDLE_STYLE }}>
            <span>Smart Grouping</span>
            <KeyboardKey style={{ marginLeft: 20 }}>g</KeyboardKey>
          </div>
        }>
        <Button onClick={handleSmartGroupCollected}>🦄</Button>
      </Tooltip>
      <Tooltip title="Sort">
        <Button onClick={handleSortTreeNodes}>
          <IconContainer icon={ICON_REGISTRY.SORT} />
        </Button>
      </Tooltip>
      {collectedSelectedTabs.length > 0 && (
        <React.Fragment>
          <Tooltip
            title={
              <div style={{ ...MIDDLE_STYLE }}>
                <span>Unpin tabs</span>
                <KeyboardKey style={{ marginLeft: 20 }}>{`[`}</KeyboardKey>
              </div>
            }>
            <Button loading={pinLoading} onClick={handleUnpinTabs}>
              <PushpinOutlined /> Unpin
            </Button>
          </Tooltip>
          <Tooltip
            title={
              <div style={{ ...MIDDLE_STYLE }}>
                <span>Pin tabs</span>
                <KeyboardKey style={{ marginLeft: 20 }}>{`]`}</KeyboardKey>
              </div>
            }>
            <Button loading={pinLoading} type="primary" onClick={handlePinTabs}>
              <PushpinFilled /> Pin
            </Button>
          </Tooltip>
        </React.Fragment>
      )}
    </Space>
  );
};

export default TabManagerEditor;
