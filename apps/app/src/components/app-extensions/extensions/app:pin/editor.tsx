/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo } from 'react';

import { CloseOutlined, PushpinOutlined, SaveOutlined } from '@ant-design/icons';
import { Space } from 'antd';

import AnimatedComponent from '@/components/animated-component';
import { BuildAppEditorButton } from '@/components/app-extensions';
import { ICON_REGISTRY, MIDDLE_STYLE } from '@/constants';
import { RepositoryTab } from '@/gql/graphql';
import { useBrowserDevService, useRepositoryContext } from '@/hooks';
import { TreeNode } from '@/models';
import { useRepositoryTabStore } from '@/stores';
import { breakdownTreeNodes, buildTree, getUpdatedCheck, sortTreeNodes } from '@/utils';

type Props = any;

const PinAppExtensionEditor = (props: Props) => {
  const {
    treeNodes: currentTreeNodes,
    setTreeNodes: setCurrentTreeNodes,
    setSelectedTreeNodes,
    setIsUpdated,
    selectedTreeNodes,
    repositoryTabs,
    isUpdated,
  } = useRepositoryContext();
  const browserDevService = useBrowserDevService();
  /** Tab state */
  const { storeLocalPinnedTab, removeLocalPinnedTab, getLocalPinnedTabs, findDuplicateTabs } =
    useRepositoryTabStore();

  const collectSelectedTabs = (treeNodes: TreeNode[]): RepositoryTab[] => {
    const { tabs } = breakdownTreeNodes(treeNodes);
    const selectedTabs = tabs.filter(tab => selectedTreeNodes[tab.id as any]);
    return selectedTabs as RepositoryTab[];
  };

  const handleCreateNewWindow = async () => {
    const tabs = collectSelectedTabs(currentTreeNodes);
    await browserDevService.openTabs(tabs as any);
  };

  const handleOpenTabs = async () => {
    const tabs = collectSelectedTabs(currentTreeNodes);
    for (const tab of tabs) {
      window.open(tab.url);
    }
  };

  const handleSortTreeNodes = () => {
    const sortedTreeNodes = sortTreeNodes(currentTreeNodes);
    setCurrentTreeNodes(sortedTreeNodes);
  };

  const handlePinTabs = async () => {
    const { tabs } = breakdownTreeNodes(currentTreeNodes);
    for (const repositoryTab of tabs) {
      if (!repositoryTab.id) continue;
      if (selectedTreeNodes[repositoryTab.id]) {
        await storeLocalPinnedTab(repositoryTab as any);
      }
    }
    await getLocalPinnedTabs();
  };

  const handleUnpinTabs = async () => {
    const { tabs } = breakdownTreeNodes(currentTreeNodes);
    for (const repositoryTab of tabs) {
      if (!repositoryTab.id) continue;
      if (selectedTreeNodes[repositoryTab.id]) {
        await removeLocalPinnedTab(repositoryTab as any);
      }
    }
    await getLocalPinnedTabs();
  };

  const handleDeselectAll = () => {
    setSelectedTreeNodes({});
  };

  const handleSelectAll = () => {
    let _selectedTreeNodes: Record<string, boolean> = {};
    for (const currentTreeNode of currentTreeNodes) {
      if (!currentTreeNode) return;
      _selectedTreeNodes = {
        ..._selectedTreeNodes,
        ...getUpdatedCheck([currentTreeNode], true),
      };
    }
    setSelectedTreeNodes(_selectedTreeNodes);
  };

  const handleRemoveDuplicate = () => {
    const { tabs: currentTabs, directories } = breakdownTreeNodes(currentTreeNodes);
    const [, remainingTabs] = findDuplicateTabs((currentTabs as any) || []);
    setCurrentTreeNodes(buildTree(remainingTabs, directories));
  };

  const handleSaveChanges = async () => {
    const { tabs } = breakdownTreeNodes(currentTreeNodes);
    for (const repositoryTab of tabs) {
      if (!repositoryTab.id) continue;
      await storeLocalPinnedTab(repositoryTab as any);
    }
    setIsUpdated(false);
  };

  const handleDiscardChanges = () => {
    const originalTreeNodes = buildTree(repositoryTabs, []);
    setCurrentTreeNodes(originalTreeNodes);
    setIsUpdated(false);
  };

  const selectedTreeNodeKeys = useMemo(
    () => Object.keys(selectedTreeNodes).filter(key => selectedTreeNodes[key]),
    [selectedTreeNodes]
  );

  useEffect(() => {
    const originalTreeNodes = buildTree(repositoryTabs, []);
    setCurrentTreeNodes(originalTreeNodes);
  }, [repositoryTabs]);

  return (
    <AnimatedComponent.OpacityFadeInDiv delay={50}>
      <Space style={MIDDLE_STYLE}>
        {[
          <BuildAppEditorButton
            action={{
              actionHandler: handleSelectAll,
              title: 'Select All',
              icon: ICON_REGISTRY.SELECT_ALL,
            }}
          />,
          <BuildAppEditorButton
            action={{
              actionHandler: handleDeselectAll,
              title: 'Deselect All',
              icon: ICON_REGISTRY.DESELECT_ALL,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(selectedTreeNodeKeys.length > 0),
              actionHandler: handleOpenTabs,
              tooltipTitle: 'Open in this window',
              icon: ICON_REGISTRY.NEW_TABS,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(selectedTreeNodeKeys.length > 0),
              actionHandler: handleCreateNewWindow,
              tooltipTitle: 'Create new window',
              icon: ICON_REGISTRY.OPEN_WINDOW,
            }}
          />,
          <BuildAppEditorButton
            action={{
              actionHandler: handleRemoveDuplicate,
              tooltipTitle: 'Remove duplicate',
              icon: ICON_REGISTRY.REMOVE_DUPLICATE,
            }}
          />,
          <BuildAppEditorButton
            action={{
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
              icon: <PushpinOutlined />,
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !(selectedTreeNodeKeys.length > 0),
              actionHandler: handlePinTabs,
              title: 'Pin',
              icon: <PushpinOutlined />,
            }}
            props={{
              type: 'primary',
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !isUpdated,
              actionHandler: handleDiscardChanges,
              title: 'Discard',
              icon: <CloseOutlined />,
            }}
            props={{
              type: 'primary',
              className: 'btn-error',
            }}
          />,
          <BuildAppEditorButton
            action={{
              hidden: !isUpdated,
              actionHandler: handleSaveChanges,
              title: 'Save',
              icon: <SaveOutlined />,
            }}
            props={{
              type: 'primary',
              className: 'btn-success',
            }}
          />,
        ]}
      </Space>
    </AnimatedComponent.OpacityFadeInDiv>
  );
};

export default PinAppExtensionEditor;
