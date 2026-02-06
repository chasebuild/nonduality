import React from 'react';

import { Button, Tag } from 'antd';
import moment from 'moment';

type Props = any;

const VERSION = 'v1.0.3';

const AppVersionButton = (props: Props) => {
  const isNewFeature = () =>
    moment({
      day: 27,
      month: 7,
      year: 2023,
    })
      .add('days', 7)
      .unix() > moment().unix();

  return (
    <Button
      onClick={() => window.open(`https://docs.tabhub.io/changelog/${VERSION}`)}
      size="large"
      style={{ borderRadius: 30, marginLeft: 10 }}>
      {isNewFeature() && (
        <Tag color="green" style={{ borderRadius: 30 }}>
          New update
        </Tag>
      )}
      <span style={{ fontWeight: 'bold', marginRight: 10 }}>Version:</span> {VERSION} 🔥
    </Button>
  );
};

export default AppVersionButton;
