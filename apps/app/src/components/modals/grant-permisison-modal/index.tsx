/* eslint-disable react-hooks/exhaustive-deps */
import React, { useMemo } from 'react';

import { Button, Modal } from 'antd';
import Browser from 'webextension-polyfill';

import {
  GLOBAL_THEME_COLOR,
  GrantPermissionSource,
  PERMISSION_DENIED_VALUE,
  getPermissionLocalKey,
} from '@/constants';
import { useBrowserDevService } from '@/hooks';
import { useAuthStore, useModalStore, useSnackbarStore, useWindowStore } from '@/stores';

type Props = any;

const GrantPermissionModal = (props: Props) => {
  const browserDevService = useBrowserDevService();
  const { closeModal, modalName: selectedModal, extraParams } = useModalStore();
  const { fetchWindows } = useWindowStore();
  const { setExtensionPermissions, extensionPermissions } = useAuthStore();
  const { enqueueNotification } = useSnackbarStore();
  const permissions = useMemo<string[]>(() => extraParams?.permissions || [], [extraParams]);
  const from = useMemo<GrantPermissionSource | undefined>(() => extraParams?.from, [extraParams]);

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

  const handleGrantPermission = async () => {
    try {
      if (!from) return;
      await browserDevService.grantPermissions(permissions);
      localStorage.setItem(
        `${getPermissionLocalKey(from, permissions[0])}`,
        PERMISSION_DENIED_VALUE
      );
      await handleFetchPermission();
      await enqueueNotification({
        name: 'Permission granted',
        description: 'Successfully grant permission',
        type: 'Success',
      });
      closeModal();
    } catch (error) {
      await enqueueNotification({
        name: 'Failed to grant permission',
        description: 'Error granting requested permission',
        type: 'Error',
      });
    }
  };

  const handleCancel = async () => {
    if (!from) return;
    localStorage.setItem(`${getPermissionLocalKey(from, permissions[0])}`, PERMISSION_DENIED_VALUE);
    await enqueueNotification({
      name: '😅 Permission denied. You can grant permission in "Help > Permissions"',
      description: 'Error granting requested permission',
      type: 'Error',
    });
    closeModal();
  };

  return (
    <Modal
      mask={false}
      maskClosable
      title="Permission Request"
      footer={[]}
      closeIcon={<></>}
      onCancel={closeModal}
      open={
        selectedModal === 'grantPermissionModal' &&
        !extensionPermissions.some(_permission =>
          permissions.some(_requestedPermission => _requestedPermission === _permission)
        )
      }>
      <div style={{ marginBottom: 20 }}>
        To grant permission manually, please go to{' '}
        <span
          style={{
            color: GLOBAL_THEME_COLOR.$dark_highlight_color,
            fontWeight: 'bold',
          }}>{`Help > Permissions`}</span>
      </div>
      {permissions[0] === 'history' && from === 'tab_manager' && (
        <div>
          <img src="permission-history.png" width={'100%'} alt="" />
          <p>
            TabHub asks for browsing history permission to display the last visited time of tabs.
          </p>
        </div>
      )}
      {permissions[0] === 'bookmarks' && from === 'tab_manager' && (
        <div>
          <img src="permission-bookmarks.png" width={'100%'} alt="" />
          <p>
            TabHub synchronizes with your browser bookmark system to help you import and manage the
            existing bookmarks seamlessly.
          </p>
        </div>
      )}
      {permissions[0] === 'history' && from === 'time_tracker' && (
        <div>
          <img src="permission-history-time-tracker.png" width={'100%'} alt="" />
          <p>
            TabHub asks for browsing history permission to collect limited least used tabs and save
            your browser memory.
          </p>
        </div>
      )}
      <Button size="large" type="primary" style={{ width: '100%' }} onClick={handleGrantPermission}>
        Grant Permission
      </Button>
      <Button
        size="large"
        type="primary"
        className="btn-error"
        style={{
          width: '100%',
          marginTop: 10,
          fontWeight: 'bold',
        }}
        onClick={handleCancel}>
        Deny
      </Button>
    </Modal>
  );
};

export default GrantPermissionModal;
