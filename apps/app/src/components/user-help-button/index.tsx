import React from 'react';
import { MdHelpOutline } from 'react-icons/md';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { useModalStore } from '@/stores';

import KeyboardKey from '../keyboard-key';

type Props = any;

const UserHelpButton = (props: Props) => {
  const { openModal } = useModalStore();
  return (
    <div
      onClick={() => openModal('userHelpModal')}
      style={{
        ...MIDDLE_STYLE,
        color: GLOBAL_THEME_COLOR.$dark_text_color,
        borderRadius: 30,
        border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
        height: 'fit-content',
        lineHeight: 'normal',
        padding: '10px 15px',
        cursor: 'pointer',
      }}>
      <MdHelpOutline style={{ marginRight: 10 }} /> Help{' '}
      <KeyboardKey style={{ marginLeft: 10 }}>?</KeyboardKey>
    </div>
  );
};

export default UserHelpButton;
