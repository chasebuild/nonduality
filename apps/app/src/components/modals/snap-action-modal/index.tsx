/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo, useState } from 'react';

import { Checkbox, Modal } from 'antd';
import Browser from 'webextension-polyfill';

import KeyboardShortcutContainer from '@/components/keyboard-shortcut-container';
import LoadableContainer from '@/components/loadable-container';
import SplashScreen from '@/components/splash-screen';
import TabCardsStack from '@/components/tab-cards-stack';
import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { useKeyComboEvent, useSnapAction, useWindowTabActions } from '@/hooks';
import { useModalStore } from '@/stores';

type Props = any;

enum SnapAction {
  SmartGrouping = 'SmartGrouping',
  SaveTabs = 'SaveTabs',
  TimeTracker = 'TimeTracker',
}

const SNAP_ACTION_KEY = 'SNAP_ACTION_REMEMBER';

const SnapActionModal = (props: Props) => {
  const { windowId, handleSnapToSave, handleSnapToSmartGroup, handleSnapToTimeTrack } =
    useSnapAction();
  const { modalName, closeModal, extraParams } = useModalStore();
  const notTriggerRemember = useMemo<boolean>(() => extraParams?.notTriggerRemember, [extraParams]);
  const [snapActionRemember, setSnapActionRemember] = useState(false);
  const { handleFetchTabsByWindow } = useWindowTabActions();
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [tabs, setTabs] = useState<Browser.Tabs.Tab[]>([]);

  const getRememberedSnapAction = () => {
    const snapAction: SnapAction | undefined = localStorage.getItem(SNAP_ACTION_KEY) as any;
    return snapAction;
  };

  const onModalClose = () => {
    const snapAction: SnapAction | undefined = getRememberedSnapAction();
    if (snapAction) handleOptionRemember(snapAction, false);
    closeModal();
  };

  const handleOptionRemember = (snapAction: SnapAction, onMount?: boolean) => {
    if (!onMount) {
      if (snapActionRemember) localStorage.setItem(SNAP_ACTION_KEY, snapAction);
      else localStorage.removeItem(SNAP_ACTION_KEY);
    }
  };

  const handleActionClicked = async (snapAction: SnapAction, onMount?: boolean) => {
    if (!windowId) return;
    handleOptionRemember(snapAction, onMount);
    const tabs = await handleFetchTabsByWindow(windowId);
    if (snapAction)
      switch (snapAction) {
        case SnapAction.SmartGrouping:
          handleSnapToSmartGroup(tabs);
          return;
        case SnapAction.SaveTabs:
          handleSnapToSave();
          return;
        case SnapAction.TimeTracker:
          handleSnapToTimeTrack();
          return;
      }
  };

  useEffect(() => {
    const init = async () => {
      setReady(false);
      const snapAction: SnapAction | undefined = getRememberedSnapAction();
      if (!notTriggerRemember && snapAction) {
        handleActionClicked(snapAction, true);
      }
      if (windowId) {
        const _tabs = await handleFetchTabsByWindow(windowId);
        setTabs(_tabs);
      }
      setReady(true);
    };
    if (modalName === 'snapActionModal' && loaded) init();
  }, [modalName, windowId, loaded]);

  useKeyComboEvent(
    [e => e.key === '1', e => e.key === '2', e => e.key === '3'],
    [
      () => handleActionClicked(SnapAction.SaveTabs),
      () => handleActionClicked(SnapAction.SmartGrouping),
      () => handleActionClicked(SnapAction.TimeTracker),
    ],
    modalName !== 'snapActionModal'
  );

  useEffect(() => {
    setLoaded(false);
    const snapAction: SnapAction | undefined = getRememberedSnapAction();
    setSnapActionRemember(!!snapAction);
    setLoaded(true);
  }, []);

  return (
    <Modal
      width={'100%'}
      className="snap-action-modal"
      footer={[]}
      maskStyle={{
        backdropFilter: 'blur(13px)',
      }}
      closeIcon={<></>}
      onCancel={onModalClose}
      open={modalName === 'snapActionModal'}>
      <LoadableContainer isLoading={!ready} loadComponent={<SplashScreen />}>
        <div style={{ height: '100%' }}>
          <div style={{ position: 'relative', ...MIDDLE_STYLE }}>
            <div style={{ marginLeft: -50 }}>
              <TabCardsStack tabs={tabs.slice(0, 30)} />
            </div>
          </div>
          <div style={{ marginTop: 100, ...MIDDLE_STYLE, flexDirection: 'column' }}>
            <div style={{ color: GLOBAL_THEME_COLOR.$text_color_contrast }}>
              <h1>There are {tabs.length} tabs active in this window</h1>
            </div>
            <div
              style={{ ...MIDDLE_STYLE, marginTop: 20, color: GLOBAL_THEME_COLOR.$primary_color }}>
              {[
                {
                  icon: '💾',
                  title: 'Save Tabs',
                  keys: ['1'],
                  handler: () => handleActionClicked(SnapAction.SaveTabs),
                },
                {
                  icon: '🦄',
                  title: 'Smart Grouping',
                  keys: ['2'],
                  handler: () => handleActionClicked(SnapAction.SmartGrouping),
                },
                {
                  icon: '⏰',
                  title: 'Time Tracker',
                  keys: ['3'],
                  handler: () => handleActionClicked(SnapAction.TimeTracker),
                },
              ].map(action => (
                <div
                  onClick={action.handler}
                  style={{ ...MIDDLE_STYLE, flexDirection: 'column', margin: '0px 50px' }}>
                  <div className="snap-action-btn">{action.icon}</div>
                  <h2 style={{ ...MIDDLE_STYLE }}>
                    <KeyboardShortcutContainer style={{ marginRight: 10 }} keys={action.keys} />
                    {action.title}
                  </h2>
                </div>
              ))}
            </div>
            <div style={{ ...MIDDLE_STYLE, marginTop: 40 }}>
              <Checkbox
                checked={snapActionRemember}
                disabled={false}
                onChange={e => {
                  setSnapActionRemember(e.target.checked);
                }}
              />
              <h2
                style={{
                  margin: 0,
                  color: GLOBAL_THEME_COLOR.$text_color_contrast,
                  marginLeft: 20,
                  fontWeight: 'normal',
                }}>
                Remember action
              </h2>
            </div>
          </div>
        </div>
      </LoadableContainer>
    </Modal>
  );
};

export default SnapActionModal;
