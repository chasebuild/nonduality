/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';

import Browser from 'webextension-polyfill';

import { fetchTabGroups } from '@/utils';

import { useBrowserDevService } from './useBrowserDevService';

export const useWindowTabGroups = (window: Browser.Windows.Window) => {
  const [tabGroups, setTabGroups] = useState<chrome.tabGroups.TabGroup[]>([]);
  const browserDevService = useBrowserDevService();

  useEffect(() => {
    const init = async () => {
      const tabGroups = await fetchTabGroups(window, browserDevService);
      setTabGroups(tabGroups);
    };
    init();
  }, [window]);

  return { tabGroups, setTabGroups };
};
