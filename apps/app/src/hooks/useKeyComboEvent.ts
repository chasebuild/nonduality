import { useEffect } from 'react';

type CallbackFn = () => void;
type KeyEventCondition = (key: KeyboardEvent) => boolean;

export const useKeyComboEvent = (
  keyEvents: KeyEventCondition[],
  callbacks: CallbackFn[],
  disabled?: boolean
) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;
      let eventIndex = 0;
      for (const keyEvent of keyEvents) {
        if (keyEvent(e)) {
          callbacks[eventIndex]();
        }
        eventIndex++;
      }
    };
    const onKeyUp = e => {
      if (disabled) return;
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, [keyEvents, callbacks, disabled]);
};
