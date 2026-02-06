import React from 'react';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { useModalStore } from '@/stores';

import KeyboardKey from '../keyboard-key';

type Props = any;

const SuperSnapButton = (props: Props) => {
  const { openModal } = useModalStore();
  return (
    <div
      className="snap-button"
      onClick={() =>
        openModal('snapActionModal', {
          notTriggerRemember: true,
        })
      }
      style={{
        ...MIDDLE_STYLE,
        textAlign: 'center',
        color: GLOBAL_THEME_COLOR.$dark_text_color,
        borderRadius: 30,
        border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
        height: 'fit-content',
        lineHeight: 'normal',
        padding: '7px 15px',
        cursor: 'pointer',
      }}>
      ⚡️ Quick Action <KeyboardKey style={{ marginLeft: 10 }}>Enter</KeyboardKey>
    </div>
  );
};

export default SuperSnapButton;
