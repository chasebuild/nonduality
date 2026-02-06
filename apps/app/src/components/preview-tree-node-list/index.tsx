import React from 'react';

import { RepositoryTab } from '@/gql/graphql';
import { TabTreeDirectory, TreeNode } from '@/models';

import DirectoryNodePreviewItem from '../directory-node-preview-item';
import LoadableContainer from '../loadable-container';
import RepositoryTabPreviewItem from '../repository-tab-preview-item';

type Props = {
  treeNodes: TreeNode[];
};

const PreviewTreeNodeList = ({ treeNodes }: Props) => {
  return (
    <LoadableContainer isLoading={treeNodes.length <= 0} loadComponent={<div>No tabs found</div>}>
      <React.Fragment>
        {treeNodes.map((treeItem: TreeNode) =>
          treeItem.type === 'tab' ? (
            <RepositoryTabPreviewItem
              key={treeItem.value.id as any}
              repositoryTab={treeItem.value as RepositoryTab}
            />
          ) : (
            <DirectoryNodePreviewItem node={treeItem.value as TabTreeDirectory} />
          )
        )}
      </React.Fragment>
    </LoadableContainer>
  );
};

export default PreviewTreeNodeList;
