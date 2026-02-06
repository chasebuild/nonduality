import { Bookmarks } from 'webextension-polyfill';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { IBrowserDevService } from '@/messaging/IBrowserDevService';

export interface BookmarkStoreState {
  bookmarks: Bookmarks.BookmarkTreeNode[];
  setBookmarks: (bookmarks: Bookmarks.BookmarkTreeNode[]) => void;
  fetchBookmarks: (browserDevService: IBrowserDevService) => Promise<Bookmarks.BookmarkTreeNode[]>;
}

export const useBookmarkStore = create<BookmarkStoreState>()(
  devtools(set => ({
    bookmarks: [],
    setBookmarks: (bookmarks: Bookmarks.BookmarkTreeNode[]) => set(_ => ({ bookmarks: bookmarks })),

    fetchBookmarks: async (browserDevService: IBrowserDevService) => {
      const bookmarks = await browserDevService.getBookmarks();
      set(_ => ({ bookmarks }));
      return bookmarks;
    },
  }))
);
