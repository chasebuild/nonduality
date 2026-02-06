import React from 'react';

import KeyboardKey from '../keyboard-key';

type Props = {
  keys: string[];
  style?: React.CSSProperties;
};

const KeyboardShortcutContainer = ({ keys, style }: Props) => {
  return (
    <span style={{ ...style }}>
      {keys.map(key => (
        <KeyboardKey>{key}</KeyboardKey>
      ))}
    </span>
  );
};

export default KeyboardShortcutContainer;
