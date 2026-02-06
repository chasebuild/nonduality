import React from 'react';

import { Avatar, Col, Row } from 'antd';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { RepositoryTab } from '@/gql/graphql';
import { WindowRepositoryTab } from '@/models';
import { shortenString } from '@/utils';

type Props = {
  key: string;
  repositoryTab: WindowRepositoryTab | RepositoryTab;
};

const RepositoryTabPreviewItem = ({ repositoryTab, key }: Props) => {
  return (
    <div key={key} style={{ cursor: 'pointer' }}>
      <Row style={{ textAlign: 'left' }} gutter={20}>
        <Col span={3} style={MIDDLE_STYLE}>
          <Avatar
            size={20}
            src={repositoryTab.favIconUrl}
            style={{ backgroundColor: GLOBAL_THEME_COLOR.$dark_secondary_color }}
            alt={repositoryTab.favIconUrl}>
            {repositoryTab.title?.slice(0, 1)}
          </Avatar>
        </Col>
        <Col className="window-tab-item" span={21} onClick={() => window.open(repositoryTab.url)}>
          <span style={{ fontSize: 12 }}>
            {shortenString((repositoryTab.customName || repositoryTab.title) as any, 38)}
          </span>
        </Col>
      </Row>
    </div>
  );
};

export default RepositoryTabPreviewItem;
