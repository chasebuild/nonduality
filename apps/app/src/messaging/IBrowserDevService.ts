import Browser, { Bookmarks } from 'webextension-polyfill';

import { RepositoryTab } from '@/gql/graphql';
import { TreeNode } from '@/models';

export interface IBrowserDevService {
  authenticateUser(token: string): Promise<void>;

  fetchWindows(): Promise<Browser.Windows.Window[]>;

  selectTab(windowId: number | undefined, tabId: number | undefined): Promise<void>;

  closeWindow(window: Browser.Windows.Window): Promise<void>;

  createTab(tab: RepositoryTab): Promise<Browser.Tabs.Tab | undefined>;

  deleteTab(tabId: number | undefined): Promise<void>;

  openTabs(tabs: RepositoryTab[]): Promise<Browser.Windows.Window | undefined>;

  moveTreeItems(treeItems: TreeNode[]): Promise<void>;

  ungroupTab(tabIds: number[]): Promise<void>;

  discardTabs(tabIds: number[]): Promise<void>;

  groupTabs(
    tabIds: number[],
    windowProperties?: chrome.tabGroups.UpdateProperties,
    groupId?: number,
    windowId?: number
  ): Promise<number>;

  queryTabGroups(windowId: number): void;

  getTabGroup(groupId: number): void;

  updateTabGroup(groupId: number, windowProperties: chrome.tabGroups.UpdateProperties): void;

  moveTabGroup(
    groupId: number,
    moveProperties: {
      index: number;
      windowId?: number;
    }
  ): void;

  getBookmarks(): Promise<Bookmarks.BookmarkTreeNode[]>;

  removeBookmarks(id: string): Promise<void>;

  createBookmark(bookmark: Browser.Bookmarks.CreateDetails): Promise<void>;

  grantPermissions(permissions: string[]): Promise<void>;

  revokePermissions(permissions: string[]): Promise<void>;

  getAllPermissions(): Promise<string[]>;
}
