/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';

import { CloseCircleFilled, TwitterOutlined } from '@ant-design/icons';
import { Button, Divider, Modal, Switch, Tabs } from 'antd';
import Browser from 'webextension-polyfill';

import AppVersionButton from '@/components/app-version-button';
import KeyboardShortcutContainer from '@/components/keyboard-shortcut-container';
import {
  GENERAL_KEYBOARD_SHORTCUT,
  GLOBAL_THEME_COLOR,
  MIDDLE_STYLE,
  PERMISSION_MAP,
  QUICK_ACTION_KEYBOARD_SHORTCUT,
  TAB_MANAGER_KEYBOARD_SHORTCUT,
} from '@/constants';
import { useBreakpoint, useBrowserDevService } from '@/hooks';
import { useAuthStore, useModalStore, useSnackbarStore, useWindowStore } from '@/stores';

type Props = any;

enum HelpTab {
  Contact = 'Contact us',
  Permissions = 'Permissions',
  KeyboardShortcut = 'Keyboard Shortcut',
}

const UserHelpModal = (props: Props) => {
  const browserDevService = useBrowserDevService();
  const { enqueueNotification } = useSnackbarStore();
  const { fetchWindows } = useWindowStore();
  const { setExtensionPermissions, extensionPermissions } = useAuthStore();
  const { isMobile, isTablet } = useBreakpoint();
  const { closeModal, modalName } = useModalStore();

  const handleFetchPermission = async () => {
    try {
      const permissions: Browser.Manifest.OptionalPermission[] =
        (await browserDevService.getAllPermissions()) as any;
      setExtensionPermissions(permissions || []);
    } catch (error) {
      setExtensionPermissions([]);
    }
    await fetchWindows(browserDevService);
  };

  const handlePermissionToggle = async (
    checked: boolean,
    permission: Browser.Manifest.OptionalPermission
  ) => {
    if (checked) {
      // Ask for permission
      await browserDevService.grantPermissions([permission]);
      await enqueueNotification({
        name: `🎉 Permission ${permission} granted.`,
        description: 'Successfully granting requested permission',
        type: 'Success',
      });
    } else {
      // Revoke permission
      await browserDevService.revokePermissions([permission]);
      await enqueueNotification({
        name: `😅 Permission ${permission} revoked. You can grant permission in "Help > Permissions"`,
        description: 'Error granting requested permission',
        type: 'Error',
      });
    }
    await handleFetchPermission();
  };

  const tabContent = {
    [HelpTab.Contact]: (
      <React.Fragment>
        <div style={{ ...MIDDLE_STYLE, justifyContent: 'space-between' }}>
          <h3>Send Feedback / Contact Support</h3>
        </div>
        <h4>💡 Send feedback/suggestions:</h4>
        <p>
          <span>
            Contact with the team directly: <a href="mailto:team@tabhub.io">team@tabhub.io</a>
          </span>
          <p>
            We truly value the input of our users, and we want to create the best experience
            possible for each and every one of you.{' '}
            <span style={{ color: GLOBAL_THEME_COLOR.$love_color, fontWeight: 'bold' }}>
              Your feedback is incredibly important to us.
            </span>
          </p>
        </p>
        <h4>🫂 Customer Support:</h4>
        <p>
          <span>
            <a href="mailto:team@tabhub.io">team@tabhub.io</a>
          </span>{' '}
          or use can use the{' '}
          <span style={{ color: GLOBAL_THEME_COLOR.$success_color, fontWeight: 'bold' }}>
            in-app chat bubble at the right corner of your app
          </span>{' '}
          to communicate with us directly.
        </p>
        <h4>🙋‍♂️ Other resources:</h4>
        <p>
          <span>
            Blog: <a href="https://blog.tabhub.io">tabhub.mne.io</a>
          </span>
          <br />
          <span>
            Website: <a href="https://tabhub.io">tabhub.io</a>
          </span>{' '}
          <br />
          <span>
            Documentation: <a href="https://tabhub.io">docs.tabhub.io</a>
          </span>{' '}
          <br />
          <span>
            <TwitterOutlined /> Twitter: <a href="https://twitter.com/tabhub_io">@tabhub_io</a>
          </span>{' '}
        </p>
      </React.Fragment>
    ),
    [HelpTab.Permissions]: (
      <React.Fragment>
        <div style={{ ...MIDDLE_STYLE, justifyContent: 'space-between' }}>
          <h3>Permissions</h3>
        </div>
        {['tabs', 'tabGroups', 'history', 'bookmarks'].map(permission => (
          <div style={{ marginBottom: '30px', ...MIDDLE_STYLE, justifyContent: 'space-between' }}>
            <div>{PERMISSION_MAP[permission].title}</div>
            {!PERMISSION_MAP[permission].default && (
              <Switch
                checked={extensionPermissions.some(_permission => _permission === permission)}
                onChange={checked => handlePermissionToggle(checked, permission as any)}
              />
            )}
          </div>
        ))}
      </React.Fragment>
    ),
    [HelpTab.KeyboardShortcut]: (
      <React.Fragment>
        <div style={{ ...MIDDLE_STYLE, justifyContent: 'space-between' }}>
          <h3>Keyboard Shortcut</h3>
          <Button
            onClick={() => window.open('https://docs.tabhub.io/get-started/overview')}
            type="primary">
            Read docs
          </Button>
        </div>
        {[
          { title: 'General', value: GENERAL_KEYBOARD_SHORTCUT },
          { title: 'Quick Action', value: QUICK_ACTION_KEYBOARD_SHORTCUT },
          { title: 'Tab Manager', value: TAB_MANAGER_KEYBOARD_SHORTCUT },
        ].map((item, index) => (
          <div>
            {index > 0 && <Divider />}
            <h4>{item.title}</h4>
            {Object.keys(item.value).map(keyboardShortcut => (
              <React.Fragment>
                <div
                  style={{ ...MIDDLE_STYLE, justifyContent: 'space-between', margin: '5px 0px' }}>
                  <div>{keyboardShortcut}</div>
                  <KeyboardShortcutContainer keys={item.value[keyboardShortcut]} />
                </div>
              </React.Fragment>
            ))}
          </div>
        ))}
      </React.Fragment>
    ),
  };

  useEffect(() => {
    const init = async () => {
      await handleFetchPermission();
    };
    init();
  }, []);

  return (
    <Modal
      footer={[]}
      closable
      width={'fit-content'}
      closeIcon={<CloseCircleFilled />}
      onCancel={closeModal}
      open={modalName === 'userHelpModal'}>
      <AppVersionButton />
      <div style={{ display: 'flex', marginTop: 20 }}>
        <Tabs
          defaultValue={HelpTab['Contact']}
          tabPosition={isTablet ? 'top' : 'left'}
          items={Object.keys(HelpTab).map(key => {
            return {
              label: HelpTab[key],
              key: HelpTab[key],
              children: (
                <div
                  style={{
                    width: !isMobile ? '500px' : '100%',
                    maxWidth: '500px',
                    overflow: 'hidden',
                  }}>
                  {tabContent[HelpTab[key]]}
                </div>
              ),
            };
          })}
        />
      </div>
    </Modal>
  );
};

export default UserHelpModal;
