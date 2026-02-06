/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from 'react';

import { Directory, RepositoryTab } from '@/gql/graphql';
import { useAuthStore } from '@/stores';
import { useBookmarkStore } from '@/stores/useBookmarksStore';
import { flattenBookmarkNodes } from '@/utils';

import { useBrowserDevService } from './useBrowserDevService';

export const useBookmarkAssets = () => {
  const browserDevService = useBrowserDevService();
  // Use the bookmark store to fetch bookmarks and update the state
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<number>(+new Date());
  const { fetchBookmarks, bookmarks, setBookmarks } = useBookmarkStore();
  const { extensionPermissions } = useAuthStore();

  const [tabs, directories] = useMemo<[RepositoryTab[], Directory[]]>(() => {
    const _tabs: RepositoryTab[] = [];
    const _directories: Directory[] = [];
    const singleLevelBookmarks = flattenBookmarkNodes(bookmarks);
    for (const bookmark of singleLevelBookmarks) {
      if (bookmark.url) {
        _tabs.push({
          id: bookmark.id,
          url: bookmark.url as any,
          parentDirectory: bookmark.parentId,
          labels: [],
          description: '',
          favIconUrl: '',
          pinned: [],
          title: bookmark.title,
        });
      } else if (bookmark.parentId) {
        _directories.push({
          id: bookmark.id,
          color: 'blue',
          name: bookmark.title,
          parentDirectory: bookmark.parentId === '0' ? undefined : bookmark.parentId,
        });
      }
    }
    return [_tabs, _directories];
  }, [bookmarks]);

  const handleRefresh = () => {
    setRefreshing(+new Date());
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const fetchedBookmarks = await fetchBookmarks(browserDevService);
        setBookmarks(fetchedBookmarks);
      } catch (error) {
        console.log(error);
      }
      setLoading(false);
    };
    init();
  }, [refreshing, extensionPermissions]);

  return {
    loading,
    setLoading,
    handleRefresh,
    bookmarks,
    tabs,
    directories,
  };
};
