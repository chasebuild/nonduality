import React from 'react';

import { UnionTab } from '@/models';

import AnimatedComponent from '../animated-component';
import WindowTabIcon from '../window-tab-icon';

type Props = {
  tabs: UnionTab[];
};

const TabCardsStack = ({ tabs }: Props) => {
  return (
    <div>
      {tabs.map((tab, index) => (
        <div
          style={{
            position: 'absolute',
            marginLeft: (index % 2 === 0 ? -1 : 1) * (tabs.length - index) * 9,
          }}>
          <AnimatedComponent.OpacityFadeInDiv delay={(tabs.length - index) * 25}>
            <WindowTabIcon
              avatarSize={60 - (tabs.length - index)}
              windowTab={tab}
              style={{
                rotate: `${(tabs.length - index) * index}deg`,
                borderRadius: 15,
                width: 70 - (tabs.length - index),
                height: 70 - (tabs.length - index),
              }}
            />
          </AnimatedComponent.OpacityFadeInDiv>
        </div>
      ))}
    </div>
  );
};

export default TabCardsStack;
