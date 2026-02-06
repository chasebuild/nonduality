import { useMemo, useState } from 'react';

import Browser from 'webextension-polyfill';

import { useBrowserDevService, useWindowTabActions } from '@/hooks';
import { TabChecked, TabTreeDirectory, TreeNode } from '@/models';
import {
  ALL_SESSION,
  useAuthStore,
  useDrawerStore,
  useModalStore,
  useRepositoryTabStore,
  useSnackbarStore,
  useTabManagerStore,
  useWindowStore,
} from '@/stores';
import { breakdownTreeNodes, sortTreeNodes } from '@/utils';

/** Hook is used for extracting action for tab manager editor */
export const useTabManagerEditorLoad = () => {
  const { plan } = useAuthStore();
  const { openModal } = useModalStore();
  const { storeLocalPinnedTab, removeLocalPinnedTab, getLocalPinnedTabs, findDuplicateTabs } =
    useRepositoryTabStore();
  const { handleSaveTabs } = useWindowTabActions();
  const { openDrawer, closeDrawer } = useDrawerStore();
  const { enqueueNotification } = useSnackbarStore();
  const browserDevService = useBrowserDevService();
  const {
    multiverseTreeNodes,
    selectedMultiverseTreeNodes,
    timeTrackerIntegrated,
    deselectAllTreeNodes,
    selectMultiverseTreeNodes,
    setTimeTrackerIntegrated,
  } = useTabManagerStore();
  const { fetchWindows, windows } = useWindowStore();
  const { selectedSession } = useTabManagerStore();
  const [pinLoading, setPinLoading] = useState<boolean>(false);
  const [suspending, setSuspending] = useState<boolean>(false);

  const collectedTreeNodes = useMemo<TreeNode[]>(() => {
    let _treeNodes: TreeNode[] = [];
    for (const multiverseKey in multiverseTreeNodes) {
      const currentTreeNodes = multiverseTreeNodes[multiverseKey];
      _treeNodes = _treeNodes.concat(currentTreeNodes);
    }
    return _treeNodes;
  }, [multiverseTreeNodes]);

  const collectedTabs = useMemo<Browser.Tabs.Tab[]>(() => {
    const { tabs } = breakdownTreeNodes(collectedTreeNodes);
    return (tabs as Browser.Tabs.Tab[]) || [];
  }, [collectedTreeNodes]);

  const collectedSelectedTabs = useMemo<Browser.Tabs.Tab[]>(() => {
    return collectedTabs.filter(
      (tab: Browser.Tabs.Tab) => selectedMultiverseTreeNodes?.[tab.windowId as any]?.[tab.id as any]
    );
  }, [collectedTabs, selectedMultiverseTreeNodes]);

  const collectSelectedTabsByWindow = (windowId: string) => {
    return collectedTabs.filter(
      (tab: Browser.Tabs.Tab) => selectedMultiverseTreeNodes[windowId as any][tab.id as any]
    );
  };

  const onRefresh = async () => {
    handleDeselectAll();
    await fetchWindows(browserDevService);
  };

  const handleSortTreeNodes = async () => {
    if (!collectedTabs) return;
    const sortedTreeNodes = sortTreeNodes(collectedTreeNodes);
    await browserDevService.moveTreeItems(sortedTreeNodes);
    await onRefresh();
  };

  const handleRemoveDuplicate = async () => {
    const promises: Promise<void>[] = [];
    const [closeTabs] = findDuplicateTabs(collectedTabs || []);
    if (closeTabs.length > 0) {
      for (const closeTab of closeTabs) {
        const tabId = parseInt(closeTab.id as any);
        promises.push(browserDevService.deleteTab(tabId));
      }
    }
    await Promise.all(promises);
    await onRefresh();
  };

  const handleCreateNewWindow = async () => {
    const promises: Promise<void>[] = [];
    const tabs = collectedSelectedTabs;
    for (const tab of tabs) {
      const tabId = parseInt(tab.id as any);
      promises.push(browserDevService.deleteTab(tabId));
    }
    await Promise.all(promises);
    await browserDevService.openTabs(tabs as any);
  };

  const handleDiscardTabs = async () => {
    setSuspending(true);
    const loadedSelectedTabs = collectedSelectedTabs.filter(tab => tab.status !== 'unloaded');
    if (loadedSelectedTabs.length > 0) {
      try {
        const tabIds: number[] = [];
        for (const tab of loadedSelectedTabs) {
          if (!tab.id) continue;
          tabIds.push(parseInt(tab.id as any));
        }
        await browserDevService.discardTabs(tabIds);
        await enqueueNotification({
          name: `Suspended ${loadedSelectedTabs.length} tabs`,
          description: 'Finished suspending tabs',
          type: 'Success',
        });
      } catch (error) {
        console.log(error);
        await enqueueNotification({
          name: `Failed to suspend ${loadedSelectedTabs.length} tabs`,
          description: 'Failed to suspend tabs',
          type: 'Error',
        });
      }
    }
    await fetchWindows(browserDevService);
    setSuspending(false);
  };

  const handleOpenTabs = async () => {
    const promises: Promise<void>[] = [];
    for (const tab of collectedSelectedTabs) {
      promises.push(browserDevService.createTab(tab as any));
    }
    await Promise.all(promises);
  };

  const handleDeleteTab = async () => {
    try {
      const promises: Promise<void>[] = [];
      for (const windowId in selectedMultiverseTreeNodes) {
        for (const windowTab of collectSelectedTabsByWindow(windowId)) {
          if (!windowTab.id) continue;
          promises.push(browserDevService.deleteTab(windowTab.id));
        }
      }
      await Promise.all(promises);
      await enqueueNotification({
        name: 'Tabs deleted successfully',
        description: 'Finished closing tabs',
        type: 'Success',
      });
    } catch (error) {
      await enqueueNotification({
        name: 'Tabs deleted failed',
        description: 'Failed closing tabs',
        type: 'Error',
      });
    }
    await onRefresh();
  };

  const handlePinTabs = async () => {
    setPinLoading(true);
    for (const windowTab of collectedSelectedTabs) {
      if (!windowTab.id) continue;
      if (collectedSelectedTabs) {
        await storeLocalPinnedTab(windowTab as any);
      }
    }
    await getLocalPinnedTabs();
    setPinLoading(false);
  };

  const handleToggleTimeTrackerIntegration = () => {
    setTimeTrackerIntegrated(!timeTrackerIntegrated);
  };

  const handleUnpinTabs = async () => {
    setPinLoading(true);
    for (const windowTab of collectedSelectedTabs) {
      if (!windowTab.id) continue;
      if (collectedSelectedTabs) {
        await removeLocalPinnedTab(windowTab as any);
      }
    }
    await getLocalPinnedTabs();
    setPinLoading(false);
  };

  const handleDeselectAll = () => {
    for (const windowId in selectedMultiverseTreeNodes) {
      deselectAllTreeNodes(windowId);
    }
  };

  const handleSelectAll = () => {
    for (const multiverseKey in multiverseTreeNodes) {
      const currentTreeNodes = multiverseTreeNodes[multiverseKey];
      selectMultiverseTreeNodes(multiverseKey, currentTreeNodes);
    }
  };

  const handleSmartGrouping = (providedTabs: Browser.Tabs.Tab[]) => {
    const _selectedTabs: Browser.Tabs.Tab[] = [];
    for (const tab of collectedSelectedTabs) {
      if (!tab.id) continue;
      _selectedTabs.push(tab);
    }
    const tabs = _selectedTabs.length === 0 ? providedTabs : _selectedTabs;
    openDrawer('smartTabGrouping', {
      tabs:
        selectedSession === ALL_SESSION
          ? tabs
          : tabs.filter(tab => tab.windowId?.toString() === selectedSession),
      instant: true,
      onTabsGrouped: async (nodes: TreeNode[]) => {
        console.log(nodes);
        /** Group selected tabs into directory, non-selected tabs remain unchanged */
        const promises: Promise<number>[] = [];
        for (const node of nodes.map(n => n.value)) {
          const directory = node as TabTreeDirectory;
          promises.push(
            browserDevService.groupTabs(
              directory.items.map(item => parseInt(item.value.id as any)),
              {
                title: directory.name,
                color: 'blue',
                collapsed: true,
              },
              undefined,
              selectedSession === ALL_SESSION ? undefined : parseInt(selectedSession)
            )
          );
        }
        await Promise.all(promises);
        await onRefresh();
        closeDrawer();
      },
    });
  };

  const handleSmartGroupCollected = () => {
    if (plan === 'pro') {
      handleSmartGrouping(collectedTabs);
    }
    if (plan === 'starter') {
      openModal('subscriptionModal');
    }
  };

  const handleSaveAllTabs = () => {
    let treeNodes: TreeNode[] = [];
    let selectedTreeNodes: TabChecked = {};
    let currentWindow: Browser.Windows.Window | undefined = undefined;
    for (const window of windows) {
      if (window.focused) currentWindow = window;
      const windowId = window.id;
      if (!windowId) continue;

      const currentTreeNodes = multiverseTreeNodes[windowId];
      if (!currentTreeNodes) continue;
      treeNodes = treeNodes.concat(currentTreeNodes);
      selectedTreeNodes = {
        ...selectedTreeNodes,
        ...selectedMultiverseTreeNodes?.[windowId],
      };
    }

    const allSelectedTreeNodes: TabChecked = {};
    const isSelected = Object.keys(selectedTreeNodes).some(key => selectedTreeNodes[key]);
    return handleSaveTabs(
      currentWindow,
      treeNodes,
      !isSelected ? allSelectedTreeNodes : selectedTreeNodes
    );
  };

  return {
    pinLoading,
    suspending,
    collectedTabs,
    collectedTreeNodes,
    collectedSelectedTabs,
    handleDiscardTabs,
    handleDeselectAll,
    handleUnpinTabs,
    handleSelectAll,
    handleSmartGrouping,
    handleSaveAllTabs,
    handleToggleTimeTrackerIntegration,
    handlePinTabs,
    handleDeleteTab,
    handleOpenTabs,
    handleCreateNewWindow,
    handleRemoveDuplicate,
    handleSortTreeNodes,
    handleSmartGroupCollected,
  };
};
