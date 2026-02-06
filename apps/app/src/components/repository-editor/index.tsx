/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo } from 'react';

import { PushpinOutlined } from '@ant-design/icons';
import { Space } from 'antd';

import { BuildAppEditorButton } from '@/components/app-extensions';
import { ICON_REGISTRY, MIDDLE_STYLE } from '@/constants';
import { usePersonal, useRepositoryContext, useRepositoryEditorActions } from '@/hooks';
import { buildTree } from '@/utils';

import AnimatedComponent from '../animated-component';
import KeyboardKey from '../keyboard-key';
import KeyboardShortcutContainer from '../keyboard-shortcut-container';

type Props = {
  actionable?: boolean;
};

const RepositoryEditor = ({ actionable }: Props) => {
  const {
    repository,
    workspace,
    setTreeNodes: setCurrentTreeNodes,
    selectedTreeNodes,
    repositoryTabs,
  } = useRepositoryContext();
  /** Tab state */
  const {
    handleCreateNewWindow,
    handlePinTabs,
    handleRemoveDuplicate,
    handleOpenTabs,
    handleRemoveTabs,
    handleSmartGrouping,
    handleSortTreeNodes,
    handleUnpinTabs,
  } = useRepositoryEditorActions();
  const { isWorkspaceAdmin } = usePersonal();

  const selectedTreeNodeKeys = useMemo(
    () => Object.keys(selectedTreeNodes).filter(key => selectedTreeNodes[key]),
    [selectedTreeNodes]
  );

  useEffect(() => {
    const originalTreeNodes = buildTree(repositoryTabs, repository?.directories || []);
    setCurrentTreeNodes(originalTreeNodes);
  }, [repositoryTabs, repository]);

  return (
    <AnimatedComponent.OpacityFadeInDiv delay={50}>
      <Space style={{ ...MIDDLE_STYLE, overflow: 'auto', flexWrap: 'wrap' }}>
        {[
          <BuildAppEditorButton
            action={{
              hidden: !(
                actionable &&
                selectedTreeNodeKeys.length > 0 &&
                isWorkspaceAdmin(workspace)
              ),
              actionHandler: handleRemoveTabs,
              tooltipTitle: (
                <div style={{ ...MIDDLE_STYLE }}>
                  <span>Remove tabs</span>
                  <KeyboardShortcutContainer style={{ marginLeft: 20 }} keys={['shift', 'd']} />
                </div>
              ),
              icon: ICON_REGISTRY.CLOSE_TABS,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(selectedTreeNodeKeys.length > 0),
              actionHandler: () => handleOpenTabs(undefined),
              tooltipTitle: (
                <div style={{ ...MIDDLE_STYLE }}>
                  <span>Open tabs</span>
                  <KeyboardShortcutContainer style={{ marginLeft: 20 }} keys={['o']} />
                </div>
              ),
              icon: ICON_REGISTRY.NEW_TABS,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(selectedTreeNodeKeys.length > 0),
              actionHandler: handleCreateNewWindow,
              tooltipTitle: (
                <div style={{ ...MIDDLE_STYLE }}>
                  <span>Open in new window</span>
                  <KeyboardShortcutContainer style={{ marginLeft: 20 }} keys={['shift', 'n']} />
                </div>
              ),
              icon: ICON_REGISTRY.OPEN_WINDOW,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(actionable && isWorkspaceAdmin(workspace)),
              actionHandler: handleRemoveDuplicate,
              tooltipTitle: 'Remove duplicate',
              icon: ICON_REGISTRY.REMOVE_DUPLICATE,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(actionable && isWorkspaceAdmin(workspace)),
              actionHandler: handleSmartGrouping,
              tooltipTitle: (
                <div style={{ ...MIDDLE_STYLE }}>
                  <span>Smart Grouping</span>
                  <KeyboardKey style={{ marginLeft: 20 }}>g</KeyboardKey>
                </div>
              ),
              icon: '🦄',
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(actionable && isWorkspaceAdmin(workspace)),
              actionHandler: handleSortTreeNodes,
              title: 'Sort',
              icon: ICON_REGISTRY.SORT,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(selectedTreeNodeKeys.length > 0),
              actionHandler: handleUnpinTabs,
              title: 'Unpin',
              tooltipTitle: (
                <div style={{ ...MIDDLE_STYLE }}>
                  <span>Unpin tabs</span>
                  <KeyboardKey style={{ marginLeft: 20 }}>{`[`}</KeyboardKey>
                </div>
              ),
              icon: <PushpinOutlined />,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(selectedTreeNodeKeys.length > 0),
              actionHandler: handlePinTabs,
              title: 'Pin',
              tooltipTitle: (
                <div style={{ ...MIDDLE_STYLE }}>
                  <span>Pin tabs</span>
                  <KeyboardKey style={{ marginLeft: 20 }}>{`]`}</KeyboardKey>
                </div>
              ),
              icon: <PushpinOutlined />,
            }}
            props={{
              type: 'primary',
            }}
          />,
        ]}
      </Space>
    </AnimatedComponent.OpacityFadeInDiv>
  );
};

export default RepositoryEditor;
