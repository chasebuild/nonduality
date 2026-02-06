import React from 'react';
import { OnDragEndResponder } from 'react-beautiful-dnd';

import { RepositoryTab } from '@/gql/graphql';
import { TabTreeDirectory, TreeNode } from '@/models';

import DirectoryNodeItem from '../directory-node-item';
import LoadableContainer from '../loadable-container';
import WindowTabItem from '../window-tab-item';

type Props = {
  treeNodes: TreeNode[];
  draggableDisabled?: boolean;
  itemSelectedCondition: (tabItem: RepositoryTab) => boolean;
  directoryOnClickedEvent: (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    directory: TabTreeDirectory
  ) => void;
  itemOnClickedEvent: (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    tab: RepositoryTab
  ) => void;
  onItemDragEvent: OnDragEndResponder;
};

const TreeNodeList = ({
  treeNodes,
  directoryOnClickedEvent,
  itemSelectedCondition,
  itemOnClickedEvent,
  onItemDragEvent,
}: Props) => {
  return (
    <LoadableContainer isLoading={treeNodes.length <= 0} loadComponent={<div>No tabs found</div>}>
      <React.Fragment>
        <div>
          {treeNodes.map(treeItem =>
            treeItem.type === 'tab' ? (
              <WindowTabItem
                actionable
                key={treeItem.value.id}
                isSelected={itemSelectedCondition(treeItem.value as RepositoryTab)}
                windowTab={treeItem.value as RepositoryTab}
                onClick={itemOnClickedEvent}
              />
            ) : (
              <DirectoryNodeItem
                onClick={directoryOnClickedEvent}
                node={treeItem.value as TabTreeDirectory}
                onItemDragEvent={onItemDragEvent}
                draggableDisabled
                isSelected={itemSelectedCondition(treeItem.value as RepositoryTab)}
                itemSelectedCondition={itemSelectedCondition}
                itemOnClickedEvent={itemOnClickedEvent}
              />
            )
          )}
        </div>
      </React.Fragment>
    </LoadableContainer>
  );
};

export default TreeNodeList;
