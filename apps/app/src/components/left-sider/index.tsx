/* eslint-disable react-hooks/exhaustive-deps */
import React from 'react';
import { BsLayoutSidebar, BsArrowBarLeft } from 'react-icons/bs';

import { Layout } from 'antd';

import { GLOBAL_THEME_COLOR } from '@/constants';
import { useAuthStore } from '@/stores';

import NavigationMenu from '../navigation-menu';

type Props = Record<string, any>;

const LeftSider = (props: Props) => {
  const { collapseSider, setCollapseSider } = useAuthStore();
  return (
    <Layout.Sider
      width={300}
      style={{ textAlign: 'left' }}
      collapsed={collapseSider}
      breakpoint="md">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexDirection: 'column',
          height: '100%',
          overflowY: 'auto',
        }}>
        <div>
          <NavigationMenu />
        </div>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
          <div
            onClick={() => setCollapseSider(!collapseSider)}
            style={{
              fontSize: 20,
              color: GLOBAL_THEME_COLOR.$dark_text_color,
              margin: '20px',
              cursor: 'pointer',
              position: 'absolute',
              bottom: 0,
            }}>
            {collapseSider ? <BsLayoutSidebar /> : <BsArrowBarLeft />}
          </div>
        </div>
      </div>
    </Layout.Sider>
  );
};

export default LeftSider;
