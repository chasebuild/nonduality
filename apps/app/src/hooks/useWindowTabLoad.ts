/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';

import Browser from 'webextension-polyfill';

import { WindowRepositoryTab } from '@/models';
import { sanitizeWindowTabs } from '@/utils';

export const useWindowTabLoad = (window: Browser.Windows.Window) => {
  const [tabs, setTabs] = useState<WindowRepositoryTab[]>([]);
  useEffect(() => {
    setTabs(sanitizeWindowTabs(window));
  }, [window]);
  return { tabs, setTabs };
};

export const useWindowsTabLoad = (windows: Browser.Windows.Window[]) => {
  const [tabs, setTabs] = useState<WindowRepositoryTab[][]>([]);
  useEffect(() => {
    const resultTabs: any[] = [];
    for (const window of windows) {
      resultTabs.push(sanitizeWindowTabs(window));
    }
    setTabs(resultTabs);
  }, [window]);
  return { tabs, setTabs };
};
