import React from 'react';

import { Col, Row } from 'antd';
import { Card } from 'antd';

import { GLOBAL_THEME_COLOR, ICON_REGISTRY } from '@/constants';
import { Directory } from '@/gql/graphql';

type Props = {
  directory: Directory;
  directoryFullPath: string;
  onClick?: (directory: Directory) => void;
};

const DirectorySearchItem = ({ onClick, directoryFullPath, directory }: Props) => {
  const COLOR = GLOBAL_THEME_COLOR.$dark_highlight_color;

  return (
    <Card hoverable style={{ cursor: 'pointer' }} onClick={() => onClick && onClick(directory)}>
      <Row style={{ display: 'flex' }}>
        <Col span={2}>{ICON_REGISTRY.DIRECTORY}</Col>
        <Col span={22}>
          <span style={{ color: COLOR, fontWeight: 'bold' }}>{directoryFullPath}</span>
        </Col>
      </Row>
    </Card>
  );
};

export default DirectorySearchItem;
