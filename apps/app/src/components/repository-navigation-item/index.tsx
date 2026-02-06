import React from 'react';
import { useHistory } from 'react-router';

import { Tooltip } from 'antd';

import { ICON_REGISTRY, MIDDLE_STYLE } from '@/constants';
import { Repository, Workspace } from '@/gql/graphql';
import { useBrowserDevService } from '@/hooks';

type Props = { workspace: Workspace | null | undefined; repository: Repository };

const RepositoryNavigationItem = ({ workspace, repository }: Props) => {
  const history = useHistory();
  const browserDevService = useBrowserDevService();

  const handleOpenInNewWindow: React.MouseEventHandler<HTMLDivElement> = async e => {
    e.stopPropagation();
    await browserDevService.openTabs(repository.tabs);
  };

  const handleSwapSession: React.MouseEventHandler<HTMLDivElement> = e => {
    //
  };

  return (
    <div
      onClick={handleSwapSession}
      className={`ant-menu-subchild ${
        history.location.pathname === `/workspace/${workspace?.slug}/${repository.slug}`
          ? 'ant-menu-subchild-selected'
          : ''
      }`}
      style={{
        ...MIDDLE_STYLE,
        cursor: 'pointer',
        fontSize: 'smaller',
      }}>
      <div style={{ marginRight: 15 }} onClick={handleOpenInNewWindow}>
        <Tooltip title="Open in new window">{ICON_REGISTRY.OPEN_WINDOW}</Tooltip>
      </div>
      <div style={{ marginRight: 10 }}>{repository.name}</div>{' '}
      <div style={{ fontSize: 'smaller' }}>+{repository.tabs.length} tabs</div>
    </div>
  );
};

export default RepositoryNavigationItem;
