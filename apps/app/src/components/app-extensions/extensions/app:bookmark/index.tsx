/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';

import ContextMenuProvider from '@/components/context-menu-provider';
import LoadableContainer from '@/components/loadable-container';
import { AddRepositoryTabsModal } from '@/components/modals';
import DirectorySearchModal from '@/components/modals/directory-search-modal';
import SelectedRepositoryProvider from '@/components/selected-repository-provider';
import SplashScreen from '@/components/splash-screen';
import { useBookmarkAssets } from '@/hooks';
import ProPlanRequiredScreen from '@/screens/ProPlanRequiredScreen';
import { useAuthStore, useModalStore } from '@/stores';

import AppExtensionAppBar from '../../app-extension-appbar';
import { RenderAppExtensionLayoutBuilder } from '../../layout-builder';
import { BookmarkAppExtensionAppbar } from './appbar';
import BookmarkAppExtensionContent from './content';

type Props = any;

const BookmarkAppExtension = (props: Props) => {
  // const { windows } = useWindowStore();
  const { plan } = useAuthStore();
  const { openModal } = useModalStore();
  const { tabs, directories, loading, setLoading, handleRefresh } = useBookmarkAssets();

  // useGrantPermissionEvent(() => windows.length !== 0, [windows], 'bookmarks', 'tab_manager');
  useEffect(() => {
    if (plan === 'starter') {
      openModal('subscriptionModal');
    }
  }, [plan]);

  return (
    <LoadableContainer isLoading={plan === 'starter'} loadComponent={<ProPlanRequiredScreen />}>
      <LoadableContainer isLoading={loading} loadComponent={<SplashScreen />}>
        <ContextMenuProvider>
          <SelectedRepositoryProvider
            repository={
              {
                directories,
                tabs,
              } as any
            }
            loading={loading}
            setLoading={setLoading}
            setRefreshing={handleRefresh}>
            {values => (
              <React.Fragment>
                <RenderAppExtensionLayoutBuilder
                  values={values}
                  appBar={
                    <AppExtensionAppBar
                      appIcon={
                        <img src="icon/bookmark.png" width={20} height={20} alt="bookmark icon" />
                      }
                      appName="Bookmark Manager"
                      description="Manage and sync your bookmark directly in Tabhub"
                      editor={<BookmarkAppExtensionAppbar />}
                      extraAction={<></>}
                    />
                  }
                  content={<BookmarkAppExtensionContent />}
                />
                <DirectorySearchModal />
                <AddRepositoryTabsModal />
              </React.Fragment>
            )}
          </SelectedRepositoryProvider>
        </ContextMenuProvider>
      </LoadableContainer>
    </LoadableContainer>
  );
};

export default BookmarkAppExtension;
