/* eslint-disable react-hooks/exhaustive-deps */
import Browser from 'webextension-polyfill';

import { Directory, RepositoryTabAsInput } from '@/gql/graphql';
import { useBrowserDevService, useRepositoryContext } from '@/hooks';
import { TabTreeDirectory, TreeNode, UnionTab } from '@/models';
import { useDrawerStore, useRepositoryTabStore } from '@/stores';
import {
  breakdownTreeNodes,
  buildTree,
  findDirectoryPathName,
  getUpdatedCheck,
  sortTreeNodes,
  tabTreeWalk,
} from '@/utils';

/** Hooks to retrieve actions used for RepositoryEditor component
 * We need this hook to reuse the method and use it in another component
 */
export const useRepositoryEditorActions = () => {
  const browserDevService = useBrowserDevService();
  const {
    repository,
    treeNodes: currentTreeNodes,
    setTreeNodes: setCurrentTreeNodes,
    setSelectedTreeNodes,
    selectedTreeNodes,
    repositoryTabs,
    setLoading,
  } = useRepositoryContext();
  /** Tab state */
  const { storeLocalPinnedTab, removeLocalPinnedTab, getLocalPinnedTabs, findDuplicateTabs } =
    useRepositoryTabStore();
  const { openDrawer } = useDrawerStore();

  const handleOpenTabs = async (windowId: number | undefined) => {
    const promises: Promise<any>[] = [];
    const visitedTabs: Record<string, boolean> = {};
    tabTreeWalk({
      treeNodes: currentTreeNodes,
      handleDirectoryItem(directory) {
        /** Pick directories which are selected */
        if (selectedTreeNodes[directory.id.toString()]) {
          /** Iterate and collect all tabs of a directory */
          const directoryTabNodes: UnionTab[] = [];
          for (const node of directory.items) {
            const nodeId = node.value.id?.toString() || '';
            if (node.type === 'tab' && selectedTreeNodes[nodeId]) {
              directoryTabNodes.push(node.value as any);
            }
          }
          /** Create directory tab nodes using API and collect IDs */
          const createTabPromises: Promise<Browser.Tabs.Tab | undefined>[] = [];
          for (const tab of directoryTabNodes) {
            visitedTabs[tab.id || ''] = true;
            /** Collect the promise and execute in the same batch with the group tabs */
            createTabPromises.push(browserDevService.createTab(tab as any));
          }
          const openLevelByLevelDirectory = async () => {
            const tabIds: number[] = [];
            const createTabPromiseResults = await Promise.all(createTabPromises);
            for (const result of createTabPromiseResults) {
              if (result && result.id) tabIds.push(result.id);
            }
            /** Group those tabs into one group */
            const title = findDirectoryPathName(currentTreeNodes, directory);
            // await browserDevService.discardTabs(tabIds);
            await browserDevService.groupTabs(
              tabIds,
              {
                title,
                color: 'blue',
                collapsed: true,
              },
              undefined,
              windowId
            );
          };
          promises.push(openLevelByLevelDirectory());
        }
      },
      handleTabItem: async item => {
        /** If a time is not under any directory and not opened yet, open it*/
        if (item.id && !visitedTabs[item.id] && selectedTreeNodes[item.id]) {
          const openSingleTab = async () => {
            const newTab: Browser.Tabs.Tab | undefined = await browserDevService.createTab(
              item as any
            );
            if (!newTab || !newTab.id) return;
          };
          promises.push(openSingleTab());
        }
      },
    });
    await Promise.all(promises);
  };

  const handleCreateNewWindow = async () => {
    const window: Browser.Windows.Window | undefined = await browserDevService.openTabs([]);
    if (window) await handleOpenTabs(window.id);
  };

  const handleSortTreeNodes = () => {
    const sortedTreeNodes = sortTreeNodes(currentTreeNodes);
    setCurrentTreeNodes(sortedTreeNodes);
  };

  const handleRemoveTabs = async () => {
    if (!repository) return;
    const _remainningDirectories: TabTreeDirectory[] = [];
    const _remainningTabs: UnionTab[] = [];
    tabTreeWalk({
      treeNodes: currentTreeNodes,
      handleDirectoryItem(directory) {
        _remainningDirectories.push(directory);
      },
      handleTabItem(item) {
        if (item.id && !selectedTreeNodes[item.id]) {
          _remainningTabs.push(item);
        }
      },
    });
    setCurrentTreeNodes(buildTree(_remainningTabs, _remainningDirectories));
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
    handleDeselectAll();
  };

  const handleSmartGrouping = () => {
    const _selectedTabs: Partial<RepositoryTabAsInput>[] = [];
    /** Prepare for grouping actions */
    const { tabs: currentTabs } = breakdownTreeNodes(currentTreeNodes);
    for (const repositoryTab of currentTabs) {
      if (!repositoryTab.id) continue;
      /** Convert tab into iput form if selected */
      if (selectedTreeNodes[repositoryTab.id]) {
        _selectedTabs.push(repositoryTab);
      }
    }
    openDrawer('smartTabGrouping', {
      tabs: _selectedTabs.length === 0 ? repositoryTabs : _selectedTabs,
      onTabsGrouped: async (groupedTabs: TreeNode[]) => {
        setLoading(true);
        try {
          if (!repository) return;
          const _groupedTabsVisited: Record<string, boolean> = {};
          const [updatedTabs, updatedDirectories]: [UnionTab[], Directory[]] = [[], []];
          /** Walk the tree and track the visited tabs */
          tabTreeWalk({
            treeNodes: groupedTabs,
            handleDirectoryItem: dirNode => {
              updatedDirectories.push(dirNode);
            },
            handleTabItem: item => {
              if (item.id) {
                _groupedTabsVisited[item.id] = true;
              }
              updatedTabs.push(item);
            },
          });
          const updatedTreeNodes = buildTree(
            [...repositoryTabs.filter(tab => !_groupedTabsVisited[tab.id]), ...updatedTabs],
            [...repository.directories, ...updatedDirectories]
          );
          setCurrentTreeNodes(updatedTreeNodes);
        } catch (error) {
          console.log(error);
        }
        setLoading(false);
      },
    });
  };

  return {
    handleOpenTabs,
    handleSmartGrouping,
    handleRemoveDuplicate,
    handleSelectAll,
    handleDeselectAll,
    handleUnpinTabs,
    handlePinTabs,
    handleCreateNewWindow,
    handleSortTreeNodes,
    handleRemoveTabs,
  };
};
