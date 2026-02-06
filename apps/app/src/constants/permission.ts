export const PERMISSION_MAP = {
  tabs: {
    title: 'View and manage your tabs',
    default: true,
  },
  tabGroups: {
    title: 'View and manage your tab groups',
    default: true,
  },
  history: {
    title: 'Browsing history',
  },
  bookmarks: {
    title: 'Viiew and manage your bookmarks',
  },
};

export type GrantPermissionSource = 'tab_manager' | 'time_tracker';
export const PERMISSION_GRANTED_VALUE = 'GRANTED';
export const PERMISSION_DENIED_VALUE = 'DENIED';
export const getPermissionLocalKey = (source: GrantPermissionSource, permission: string) => {
  return `TABHUB_BROWSER_API_PERMISSON:${source}_${permission}`;
};
