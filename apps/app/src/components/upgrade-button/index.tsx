import React from 'react';

import { Button } from 'antd';

import { GLOBAL_THEME_COLOR } from '@/constants';
import { useAuthStore, useModalStore } from '@/stores';

type Props = any;

const UpgradeButton = (props: Props) => {
  const { openModal } = useModalStore();
  const { plan } = useAuthStore();
  const handleUpgrade = () => {
    openModal('subscriptionModal');
  };
  return (
    <Button size="large" onClick={handleUpgrade}>
      <span style={{ color: GLOBAL_THEME_COLOR.$success_color, fontWeight: 'bold' }}>
        {plan === 'pro' ? 'Your plan: PRO ✅' : 'Access all features ❇️'}
      </span>
    </Button>
  );
};

export default UpgradeButton;
