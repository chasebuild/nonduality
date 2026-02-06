import React from 'react';

import { Avatar, Col, Row } from 'antd';
import moment from 'moment';
import Browser from 'webextension-polyfill';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { shortenString } from '@/utils';

type Props = {
  windowTab: Partial<Browser.Tabs.Tab>;
  timestamp: number;
};

const TimelessDeprecatedTabItem = ({ windowTab, timestamp, ...props }: Props) => {
  return (
    <div {...props} style={{ cursor: 'pointer' }}>
      <Row className={`window-tab-item`} style={{ textAlign: 'left', ...MIDDLE_STYLE }} gutter={20}>
        <Col span={1}>
          <Avatar
            size={20}
            src={windowTab?.favIconUrl}
            style={{ backgroundColor: GLOBAL_THEME_COLOR.$dark_secondary_color }}
            alt={windowTab?.favIconUrl}>
            {windowTab.title?.slice(0, 1)}
          </Avatar>
        </Col>
        <Col span={7}>
          <div style={{ wordBreak: 'break-all', fontSize: 11 }}>
            {shortenString(windowTab?.title?.split(' - ')[0] as any, 35)}
          </div>
        </Col>
        <Col span={12}>
          <div style={{ fontSize: 10, wordBreak: 'break-word' }}>
            <div className="tab-href">{shortenString(windowTab?.url || '', 100)}</div>
          </div>
        </Col>
        <Col span={4}>
          <span style={{ fontSize: 'smaller' }}>{moment.unix(timestamp).fromNow()}</span>
        </Col>
      </Row>
    </div>
  );
};

export default TimelessDeprecatedTabItem;
