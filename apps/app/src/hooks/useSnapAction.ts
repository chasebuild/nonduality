/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from 'react';

import Browser from 'webextension-polyfill';

import { TabChecked } from '@/models';
import { useModalStore } from '@/stores';
import { buildTree } from '@/utils';

import { useAppNavigation } from './useAppNavigation';
import { useBrowserDevService } from './useBrowserDevService';
import { useTabManagerEditorLoad } from './useTabManagerEditorLoad';
import { useURLQuery } from './useUrlQuery';
import { useWindowTabActions } from './useWindowTabActions';

export const useSnapAction = () => {
  const { handleSmartGrouping } = useTabManagerEditorLoad();
  const query = useURLQuery();
  const { openModal, closeModal } = useModalStore();
  const { navigate } = useAppNavigation();
  const { handleSaveTabs } = useWindowTabActions();
  const browserDevService = useBrowserDevService();
  const action = useMemo<string | undefined | null>(() => query.get('action'), [query]);
  const [windowId, setWindowId] = useState<string | undefined | null>();

  const handleSnapToSmartGroup = async (providedTabs: Browser.Tabs.Tab[]) => {
    await closeModal();
    return handleSmartGrouping(providedTabs);
  };

  const handleSnapToTimeTrack = async () => {
    await closeModal();
    setTimeout(() => {
      navigate('time-tracker');
    }, 500);
  };

  const handleSnapToSave = async () => {
    try {
      const windows = await browserDevService.fetchWindows();
      const selectedWindow = windows.find(window => window.focused);
      if (!selectedWindow) return;
      const treeNodes = buildTree(selectedWindow.tabs || [], []);
      const selectedTreeNodes: TabChecked = {};
      for (const treeNode of treeNodes) {
        if (!treeNode.value.id) continue;
        selectedTreeNodes[treeNode.value.id] = true;
      }
      handleSaveTabs(selectedWindow, treeNodes, selectedTreeNodes);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const watchEventFromExtension = async () => {
      if (action === 'extension_clicked') {
        openModal('snapActionModal');
      }
    };
    watchEventFromExtension();
  }, [action, windowId]);

  useEffect(() => {
    const init = async () => {
      const windows = await browserDevService.fetchWindows();
      const selectedWindow = windows.find(window => window.focused);
      setWindowId(selectedWindow?.id?.toString());
    };
    init();
  }, []);

  return {
    handleSnapToTimeTrack,
    handleSnapToSmartGroup,
    handleSnapToSave,
    windowId,
  };
};
