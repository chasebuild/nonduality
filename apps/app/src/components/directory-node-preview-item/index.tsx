import React, { useState } from 'react';

import { Col, Row } from 'antd';

import { GLOBAL_THEME_COLOR, ICON_REGISTRY } from '@/constants';
import { TabTreeDirectory } from '@/models';
import { shortenString } from '@/utils';

import PreviewTreeNodeList from '../preview-tree-node-list';

type Props = {
  node: TabTreeDirectory;
  draggableDisabled?: boolean;
  onClick?: (directoryNode: TabTreeDirectory) => void;
};

const DirectoryNodePreviewItem = ({ node, onClick }: Props) => {
  const COLOR = GLOBAL_THEME_COLOR.$dark_highlight_color;
  const [collapsed, setCollapsed] = useState<boolean>(true);
  const handleClicked = () => {
    setCollapsed(!collapsed);
    onClick && onClick(node);
  };

  return (
    <div>
      <Row className={`window-tab-item`} style={{ textAlign: 'left' }} onClick={handleClicked}>
        <Col span={2}>{ICON_REGISTRY.DIRECTORY}</Col>
        <Col span={22}>
          <span style={{ color: COLOR, fontWeight: 'bold' }}>
            {shortenString(node.name as any, 35)}
          </span>
        </Col>
      </Row>
      {!collapsed && (
        <div
          style={{
            marginLeft: 15,
            borderLeft: `1px solid ${GLOBAL_THEME_COLOR.$dark_secondary_color}`,
          }}>
          <PreviewTreeNodeList treeNodes={node.items} />
        </div>
      )}
    </div>
  );
};

export default DirectoryNodePreviewItem;
