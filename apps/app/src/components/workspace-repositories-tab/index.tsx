/* eslint-disable react-hooks/exhaustive-deps */
import React from 'react';

import { LoadingOutlined } from '@ant-design/icons';
import { Row } from 'antd';

import { useLoadWorkspaceRepositories } from '@/hooks';

import LoadableContainer from '../loadable-container';
import RepositoryList from '../repository-list';

type Props = {
  workspaceId: string | undefined;
};

const WorkspaceRepositoriesTab = ({ workspaceId }: Props) => {
  const { isLoading, repositories } = useLoadWorkspaceRepositories(workspaceId);
  return (
    <LoadableContainer isLoading={isLoading} loadComponent={<LoadingOutlined />}>
      <Row gutter={24}>
        <RepositoryList repositories={repositories} />
      </Row>
    </LoadableContainer>
  );
};

export default WorkspaceRepositoriesTab;
