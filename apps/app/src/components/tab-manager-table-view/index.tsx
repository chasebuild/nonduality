import React, { useMemo } from 'react';

import { MIDDLE_STYLE } from '@/constants';
import { ALL_SESSION, useTabManagerStore, useWindowStore } from '@/stores';

import ContextMenuProvider from '../context-menu-provider';
import WindowContainer from '../window-container';

const TabManagerTableView = () => {
  const { windows } = useWindowStore();
  const { selectedSession } = useTabManagerStore();

  const filteredWindows = useMemo(
    () =>
      windows.filter(
        window =>
          selectedSession === ALL_SESSION || (window.id as any) === parseInt(selectedSession)
      ),
    [windows, selectedSession]
  );

  return (
    <div
      style={{
        padding: '10px 30px',
        height: 'auto',
      }}>
      <div style={{ ...MIDDLE_STYLE, width: '100%', flexDirection: 'column' }}>
        {filteredWindows.map(browserWindow => (
          <ContextMenuProvider offsetX={0} offsetY={0}>
            <div
              key={browserWindow.id?.toString()}
              style={{ marginBottom: 20, width: '100%', ...MIDDLE_STYLE }}>
              <WindowContainer browserWindow={browserWindow} />
            </div>
          </ContextMenuProvider>
        ))}
      </div>
    </div>
  );
};

export default TabManagerTableView;
