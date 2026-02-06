import Browser from 'webextension-polyfill';

export type SingleLevelBookmarkNode = Omit<Browser.Bookmarks.BookmarkTreeNode, 'children'>;

export const flattenBookmarkNodes = (
  _bookmarks: Browser.Bookmarks.BookmarkTreeNode[]
): SingleLevelBookmarkNode[] => {
  let result: SingleLevelBookmarkNode[] = [];
  for (const bookmark of _bookmarks) {
    result.push({
      ...bookmark,
    });
    if (bookmark.children && bookmark.children.length > 0) {
      result = result.concat(flattenBookmarkNodes(bookmark.children));
    }
  }
  return result;
};
