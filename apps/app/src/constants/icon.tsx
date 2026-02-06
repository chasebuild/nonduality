import { MdOutlineExtension, MdOutlineScreenSearchDesktop } from 'react-icons/md';
import {
  TbArrowsUpDown,
  TbScreenShare,
  TbGripHorizontal,
  TbFolders,
  TbFoldersOff,
  TbFolderPlus,
  TbFolderX,
  TbDownload,
  TbDragDrop2,
  TbCards,
  TbBorderAll,
  TbBorderNone,
  TbSwipe,
  TbSquaresDiagonal,
  TbTable,
  TbColumns2,
  TbRefresh,
  TbShare,
  TbBookmark,
  TbLayoutList,
  TbTableImport,
  TbHelp,
  TbSettings,
  TbCategory,
  TbTrash,
} from 'react-icons/tb';

import {
  FolderOutlined,
  ClockCircleOutlined,
  HomeOutlined,
  PushpinOutlined,
  SaveOutlined,
  SearchOutlined,
  PlayCircleOutlined,
  StarOutlined,
} from '@ant-design/icons';

const CenteredBookmarkIcon = () => {
  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'left',
    width: '25px',
    height: '40px',
  };

  return (
    <div style={containerStyle}>
      <TbBookmark />
    </div>
  );
};

export const ICON_REGISTRY = {
  HOME: <HomeOutlined />,
  PRIVACY: <TbHelp />,
  DIRECTORY: <img src="icon/directory.png" width={20} height={20} alt="directory icon" />,
  BOOKMARK: <CenteredBookmarkIcon />,
  WORKSPACE: <FolderOutlined />,
  QUICK_ACCESS: <StarOutlined />,
  PIN: <PushpinOutlined />,
  EXPLORE: <TbCategory />,
  SETTING: <TbSettings />,
  TIME_TRACKER: <ClockCircleOutlined />,
  TAB_MANAGER: <PlayCircleOutlined />,
  EXTENSION: <MdOutlineExtension />,
  WEBSEARCH: <MdOutlineScreenSearchDesktop />,
  SEARCH: <SearchOutlined />,
  SAVE: <SaveOutlined />,
  SORT: <TbArrowsUpDown />,
  SMART_GROUP: <div>🦄</div>,
  SHARE: <TbShare />,
  OPEN_WINDOW: <TbScreenShare />,
  DRAG_BUTTON: <TbGripHorizontal />,
  DRAG_AND_DROP: <TbDragDrop2 />,
  GROUP_TABS: <TbFolders />,
  UNGROUP_TABS: <TbFoldersOff />,
  CREATE_GROUP: <TbFolderPlus />,
  CLOSE_GROUP: <TbFolderX />,
  DOWNLAOD: <TbDownload />,
  NEW_TABS: <TbTableImport />,
  SELECT_ALL: <TbBorderAll />,
  DESELECT_ALL: <TbBorderNone />,
  CLOSE_TABS: <TbTrash />,
  SWITCH_TAB: <TbSwipe />,
  REMOVE_DUPLICATE: <TbSquaresDiagonal />,
  SUSPEND_TABS: <div>😴</div>,
  VIEW_TABLE_MODE: <TbTable />,
  VIEW_COLUMN_MDOE: <TbColumns2 />,
  VIEW_LIST_MODE: <TbLayoutList />,
  VIEW_CARD_MODE: <TbCards />,
  REFRESH: <TbRefresh />,
};
