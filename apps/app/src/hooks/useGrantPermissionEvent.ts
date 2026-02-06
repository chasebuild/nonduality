/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';

import Browser from 'webextension-polyfill';

import { GrantPermissionSource, PERMISSION_DENIED_VALUE, getPermissionLocalKey } from '@/constants';
import { useAuthStore, useModalStore } from '@/stores';
import { isChromeCompatible } from '@/utils';

export const useGrantPermissionEvent = (
  condCheck: () => boolean,
  dependencies: any[],
  requiredPermission: Browser.Manifest.OptionalPermission,
  source: GrantPermissionSource
) => {
  const { openModal } = useModalStore();
  const { extensionPermissions } = useAuthStore();
  useEffect(() => {
    const init = async () => {
      if (isChromeCompatible && condCheck()) {
        const permissionLocalValue = localStorage.getItem(
          getPermissionLocalKey(source, requiredPermission)
        );
        if (
          !extensionPermissions.some(permission => permission === requiredPermission) &&
          permissionLocalValue !== PERMISSION_DENIED_VALUE
        ) {
          openModal('grantPermissionModal', {
            permissions: [requiredPermission],
            from: source,
          });
        }
      }
    };
    init();
  }, dependencies);
};
