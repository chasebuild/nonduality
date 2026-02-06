import React from 'react';

import { Layout, Radio, RadioChangeEvent, Space, Tag, Tooltip } from 'antd';

import { GLOBAL_THEME_COLOR, ICON_REGISTRY, MIDDLE_STYLE } from '@/constants';
import { useBreakpoint } from '@/hooks';
import { ViewMode, useAuthStore, useTabManagerStore, useWindowStore } from '@/stores';

import IconContainer from '../icon-container';
import TabManagerEditor from '../tab-manager-editor';
import TabManagerSessionSelect from '../tab-manager-session-select';

type Props = any;

const TabManagerAppBar = (props: Props) => {
  const { windows } = useWindowStore();
  const { isTablet } = useBreakpoint();
  const { setViewMode, viewMode } = useTabManagerStore();
  const { collapseSider } = useAuthStore();

  const onViewModeChange = (e: RadioChangeEvent) => {
    setViewMode(e.target.value);
  };

  return (
    <Layout.Header
      style={{
        position: 'fixed',
        zIndex: 1,
        left: isTablet ? 0 : collapseSider ? 70 : 300,
        margin: '10px 20px',
        borderRadius: '30px',
        right: 0,
        padding: '0px 20px',
        display: !isTablet ? 'flex' : 'none',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 'fit-content',
        flexWrap: 'wrap',
        backdropFilter: 'blur(8px)',
        backgroundColor: GLOBAL_THEME_COLOR.$glassy_background_color,
        border: `1px solid ${GLOBAL_THEME_COLOR.$border_color}`,
        boxShadow: 'rgba(99, 99, 99, 0.1) 0px 2px 8px 0px',
      }}>
      <Space style={{ ...MIDDLE_STYLE }}>
        <TabManagerEditor />
      </Space>
      <Space style={{ ...MIDDLE_STYLE }}>
        {viewMode === ViewMode.TableMode && <TabManagerSessionSelect />}
        <Tag color="blue" style={{ borderRadius: '50px' }}>{`${windows.length} active ${
          windows.length > 1 ? 'windows' : 'window'
        }`}</Tag>
        <Radio.Group value={viewMode} defaultValue={viewMode} onChange={onViewModeChange}>
          <Tooltip title="Column Mode">
            <Radio.Button value={ViewMode.ColumnMode}>
              <IconContainer icon={ICON_REGISTRY.VIEW_COLUMN_MDOE} />
            </Radio.Button>
          </Tooltip>
          <Tooltip title="Table Mode">
            <Radio.Button value={ViewMode.TableMode}>
              <IconContainer icon={ICON_REGISTRY.VIEW_TABLE_MODE} />
            </Radio.Button>
          </Tooltip>
        </Radio.Group>
      </Space>
    </Layout.Header>
  );
};

export default TabManagerAppBar;
