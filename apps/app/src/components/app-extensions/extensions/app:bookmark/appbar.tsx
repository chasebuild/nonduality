import React from 'react';

import { DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, Radio, Space, Tooltip } from 'antd';

import IconContainer from '@/components/icon-container';
import { ICON_REGISTRY, MIDDLE_STYLE } from '@/constants';
import { RepositoryTab } from '@/gql/graphql';
import { useBreakpoint, useBrowserDevService, useRepositoryContext } from '@/hooks';
import { TabChecked, TabTreeDirectory, TreeNode } from '@/models';
import { ViewMode, useSnackbarStore } from '@/stores';
import { buildTree, flattenTree } from '@/utils';

import BookmarkAppExtensionEditor from './editor';

export const BookmarkAppExtensionAppbar = () => {
  const { isMobile } = useBreakpoint();
  const browserDevService = useBrowserDevService();
  const { enqueueNotification } = useSnackbarStore();
  const {
    originalTreeNodes,
    repositoryTabs,
    repository,
    treeNodes: currentTreeNodes,
    viewMode,
    isUpdated,
    onRefresh,
    setLoading,
    setIsUpdated,
    setSelectedTreeNodes,
    setTreeNodes,
    onViewModeChanged,
  } = useRepositoryContext();

  const handleSaveChanges = async () => {
    if (isUpdated) {
      if (!repository) return;
      setLoading(true);

      try {
        const promises: Promise<void>[] = [];
        const currentTreeMap: Record<string, TreeNode> = {};
        const originalTreeMap: Record<string, TreeNode> = {};
        /** Flatten tree into list of tree nodes */
        const [flattenCurrentTree, flattenOriginalTree] = [
          flattenTree(currentTreeNodes),
          flattenTree(originalTreeNodes),
        ];
        const bookmarkMoved = (id: string) =>
          (originalTreeMap[id].value as any).parentDirectory !==
          (currentTreeMap[id].value as any).parentDirectory;
        /** Build hashmap for faster retrieval */
        for (const treeNode of flattenCurrentTree) {
          currentTreeMap[treeNode.value.id as any] = treeNode;
        }
        for (const originalTreeNode of flattenOriginalTree) {
          originalTreeMap[originalTreeNode.value.id as any] = originalTreeNode;
        }
        /** Collect added and removed tree nodes */
        const [addedTreeNodes, removedTreeNodes]: [TreeNode[], TreeNode[]] = [[], []];
        for (const treeNode of flattenCurrentTree) {
          /** Can't find the current tree node in the original tree => Added */
          const treeNodeId: string = treeNode.value.id as any;
          if (!originalTreeMap[treeNodeId] || bookmarkMoved(treeNodeId)) {
            addedTreeNodes.push(treeNode);
          }
        }

        for (const treeNode of flattenOriginalTree) {
          /** Can't find the original tree node in the updated tree => Removed */
          const treeNodeId: string = treeNode.value.id as any;
          if (!currentTreeMap[treeNodeId] || bookmarkMoved(treeNodeId)) {
            removedTreeNodes.push(treeNode);
          }
        }

        /** Add tree nodes to bookmark tree */
        for (const treeNode of addedTreeNodes) {
          if (!treeNode.value.id) continue;
          if (treeNode.type === 'directory') {
            const dir = treeNode.value as TabTreeDirectory;
            promises.push(
              browserDevService.createBookmark({
                parentId: dir.parentDirectory as any,
                title: dir.name,
              })
            );
          } else {
            const tab = treeNode.value as RepositoryTab;
            promises.push(
              browserDevService.createBookmark({
                parentId: tab.parentDirectory as any,
                title: tab.title,
                url: tab.url,
              })
            );
          }
        }
        /** Remove tree nodes from bookmark tree */
        const removedCheck: TabChecked = {};
        for (const treeNode of removedTreeNodes) {
          const ID = treeNode.value.id;
          if (!ID || removedCheck[ID]) continue;
          removedCheck[ID as any] = true;
          promises.push(browserDevService.removeBookmarks(ID.toString()));
          // Mark directory nodes as removed if directory is removed
          if (treeNode.type === 'directory') {
            const dir = treeNode.value as TabTreeDirectory;
            for (const subDirNode of flattenTree(dir.items)) {
              removedCheck[subDirNode.value.id as any] = true;
            }
          }
        }

        await Promise.all(promises);
        setSelectedTreeNodes({});
        onRefresh();
        await enqueueNotification({
          name: 'Saving changes successfully',
          description: 'Successfully saving changes',
          type: 'Success',
        });
        setIsUpdated(false);
      } catch (error) {
        console.log(error);
        await enqueueNotification({
          name: 'Failed to save',
          description: 'Error saving changes',
          type: 'Error',
        });
      }
      setLoading(false);
    }
  };

  const handleDiscardChanges = async () => {
    if (isUpdated) {
      const originalTreeNodes = buildTree(repositoryTabs, repository?.directories || []);
      setTreeNodes(originalTreeNodes);
    }
  };

  return (
    <div
      style={{
        ...MIDDLE_STYLE,
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        width: '100%',
      }}>
      <BookmarkAppExtensionEditor />
      <Space style={{ ...MIDDLE_STYLE, flexWrap: 'wrap' }}>
        <Button onClick={onRefresh}>
          <IconContainer icon={ICON_REGISTRY.REFRESH} style={{ marginRight: 10 }} /> Refresh
        </Button>
        {isUpdated && (
          <React.Fragment>
            <Button type="primary" className="btn-error" onClick={handleDiscardChanges}>
              <DeleteOutlined /> {!isMobile ? 'Discard' : ''}
            </Button>
            <Button type="primary" className="btn-success" onClick={handleSaveChanges}>
              <SaveOutlined /> {!isMobile ? 'Save' : ''}
            </Button>
          </React.Fragment>
        )}
        <Radio.Group
          value={viewMode}
          defaultValue={viewMode}
          onChange={e => onViewModeChanged(e.target.value)}>
          <Tooltip title="Table Mode">
            <Radio.Button value={ViewMode.TableMode}>
              <IconContainer icon={ICON_REGISTRY.VIEW_TABLE_MODE} />
            </Radio.Button>
          </Tooltip>
          <Tooltip title="Card Mode">
            <Radio.Button value={ViewMode.CardMode}>
              <IconContainer icon={ICON_REGISTRY.VIEW_CARD_MODE} />
            </Radio.Button>
          </Tooltip>
        </Radio.Group>
      </Space>
    </div>
  );
};
