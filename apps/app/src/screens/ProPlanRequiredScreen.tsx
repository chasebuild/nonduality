import React from 'react';

import { UpgradeButton } from '@/components';
import { MIDDLE_STYLE } from '@/constants';

type Props = {
  style?: React.CSSProperties;
};

const ProPlanRequiredScreen = ({ style }: Props) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'center',
      height: '80vh',
      width: '100%',
      flexDirection: 'column',
      ...MIDDLE_STYLE,
      ...style,
    }}>
    <div
      style={{ display: 'flex', justifyContent: 'center', flexDirection: 'column', maxWidth: 400 }}>
      <h2>Access this feature in Pro Plan</h2>
      <p style={{ margin: '0px 0px 20px 0px' }}>
        Unlimited feature access is only{' '}
        <span style={{ fontWeight: 'bold', color: 'blue' }}>6.99$/month</span>
      </p>
      <UpgradeButton />
    </div>
  </div>
);

export default ProPlanRequiredScreen;
