import React from 'react';

type Props = {
  children: React.ReactNode;
  style?: React.CSSProperties;
};

const KeyboardKey = ({ children, style }: Props) => {
  return (
    <span
      className="keyboard-key"
      style={{ textAlign: 'center', verticalAlign: 'middle', ...style }}>
      {children}
    </span>
  );
};

export default KeyboardKey;
