import React from 'react';

import { Avatar, Badge } from 'antd';

import { GLOBAL_THEME_COLOR } from '@/constants';
import { useTimeMachineContext } from '@/hooks';
import { generateHSLColor, shortenString } from '@/utils';

type Props = any;

const TimeTrackerActiveTab = (props: Props) => {
  const { currentBrowsingTab, trackedTabs } = useTimeMachineContext();
  if (currentBrowsingTab && trackedTabs.length > 0) {
    return (
      <div style={{ width: '100%' }}>
        <div>
          <Badge
            key={'current-browsing-tab'}
            color={generateHSLColor(currentBrowsingTab.url || '')}
            text={
              <span style={{ color: GLOBAL_THEME_COLOR.$dark_text_color }}>
                <Avatar
                  size={20}
                  src={currentBrowsingTab?.favIconUrl}
                  style={{
                    backgroundColor: GLOBAL_THEME_COLOR.$dark_secondary_color,
                    marginRight: 10,
                  }}
                  alt={currentBrowsingTab?.favIconUrl}>
                  {currentBrowsingTab.title?.slice(0, 1)}
                </Avatar>
                {shortenString(currentBrowsingTab.url || '', 40)}
              </span>
            }
          />
        </div>
      </div>
    );
  }
  return <Badge key={'current-browsing-tab'} color={'grey'} text={'No tab is currently active'} />;
};

export default TimeTrackerActiveTab;
