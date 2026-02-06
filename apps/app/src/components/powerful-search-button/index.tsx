import React from 'react';

import { useModalStore } from '@/stores';

import KeyboardKey from '../keyboard-key';

type Props = any;

const PowerfulSearchButton = (props: Props) => {
  const { openModal } = useModalStore();
  const handleOpenPowerfulSearch = () => {
    openModal('superSearch');
  };
  return (
    <div className="powerful-search-button" onClick={handleOpenPowerfulSearch}>
      <button className="powerful-search-input">
        🔍 <span style={{ marginLeft: 15 }}>Search window tabs, repositories & workspaces</span>
        <span style={{ marginLeft: 10 }}>
          <KeyboardKey>/</KeyboardKey>
        </span>
      </button>
    </div>
  );
};

export default PowerfulSearchButton;
