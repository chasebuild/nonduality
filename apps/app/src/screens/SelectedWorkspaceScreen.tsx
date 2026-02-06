/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';

import { StarFilled, StarOutlined } from '@ant-design/icons';
import { Breadcrumb, Button, Tabs, TabsProps } from 'antd';

import {
  HelmetWrapper,
  LoadableContainer,
  MemberAvatarsGroup,
  RenderUpdatedTime,
  SplashScreen,
  WorkspaceAvatar,
  WorkspaceSettingsTab,
} from '@/components';
import WorkspaceRepositoriesTab from '@/components/workspace-repositories-tab';
import { GLOBAL_THEME_COLOR, LOCAL_WORKSPACE_ID, MIDDLE_STYLE, localWorkspace } from '@/constants';
import { Workspace } from '@/gql/graphql';
import { selectQuickAccessWorkspaceMutation } from '@/graphql';
import { useBreakpoint } from '@/hooks';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { apolloClient } from '@/services/ApolloService';
import { useAuthStore, useWorkspaceStore } from '@/stores';

type Props = {
  noStyle?: boolean;
  quickAccessWorkspaceSlug?: string;
};

enum WorkspaceTab {
  Settings = 'settings',
  Repositories = 'repositories',
}

const SelectedWorkspaceScreen = ({ quickAccessWorkspaceSlug, noStyle }: Props) => {
  const { isMobile } = useBreakpoint();
  const { workspaceSlug: selectedWorkspaceSlug } = useParams<{
    workspaceSlug: string;
  }>();
  const { user, fetchCurrentUser, setUser } = useAuthStore();
  const { fetchWorkspaceBySlug, isRefreshing } = useWorkspaceStore();
  const workspaceSlug = useMemo(() => {
    return quickAccessWorkspaceSlug || selectedWorkspaceSlug;
  }, [quickAccessWorkspaceSlug, selectedWorkspaceSlug]);
  const { navigate } = useAppNavigation();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [workspace, setWorkspace] = useState<Workspace | undefined | null>();
  const [tab, setTab] = useState<string>(WorkspaceTab.Repositories);

  const handleSetWorkspaceQuickAccess = async () => {
    if (!workspace) return;
    setIsLoading(true);
    try {
      await apolloClient.mutate({
        mutation: selectQuickAccessWorkspaceMutation,
        variables: {
          workspaceId: workspace.id !== LOCAL_WORKSPACE_ID ? workspace.id : '',
        },
      });
      const user = await fetchCurrentUser();
      setUser(user);
    } catch (error: any) {
      console.log(error);
    }
    setIsLoading(false);
  };

  const handleTabChanged = (newTab: string) => {
    setTab(newTab);
  };

  const handleSwitchWorkspace = () => {
    navigate('workspace');
  };

  useEffect(() => {
    const initWorkspace = async () => {
      setIsLoading(true);
      let fetchedWorkspace: Workspace | null | undefined = null;
      if (workspaceSlug === localWorkspace.slug) {
        setWorkspace(localWorkspace);
      } else if (workspaceSlug) {
        try {
          fetchedWorkspace = await fetchWorkspaceBySlug(workspaceSlug);
          if (!fetchedWorkspace) return;
          setWorkspace(fetchedWorkspace);
        } catch (error) {
          console.log(error);
        }
      }
      setIsLoading(false);
    };
    initWorkspace();
  }, [isRefreshing, workspaceSlug, user]);

  if (!workspaceSlug) return <div>No workspace provided</div>;

  const items: TabsProps['items'] = [
    {
      key: WorkspaceTab.Repositories,
      label: `Repositories`,
      children: <WorkspaceRepositoriesTab workspaceId={workspace?.id} />,
    },
    ...(workspace?.id !== LOCAL_WORKSPACE_ID
      ? [
          {
            key: WorkspaceTab.Settings,
            label: `Settings`,
            children: <WorkspaceSettingsTab workspaceId={workspace?.id} />,
          },
        ]
      : []),
  ];

  return (
    <HelmetWrapper title={`${isLoading ? 'Loading workspace...' : workspace?.name}`} noBrandName>
      <div style={{ ...(noStyle ? {} : { padding: isMobile ? '10px 20px' : '10px 40px' }) }}>
        <LoadableContainer isLoading={isLoading} loadComponent={<SplashScreen />}>
          <React.Fragment>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 10,
                flexWrap: 'wrap',
              }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}>
                {workspace && (
                  <div style={{ ...MIDDLE_STYLE }}>
                    <WorkspaceAvatar workspace={workspace} />
                    <Breadcrumb
                      style={{ marginLeft: 20 }}
                      items={[
                        {
                          href: '#/workspace/browse',
                          title: 'Workspaces',
                        },
                        {
                          href: `#/workspaces/${workspace?.slug}`,
                          title: workspace?.name || 'Unknown',
                        },
                      ]}
                    />
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div
                  style={{
                    fontSize: 12,
                    color: GLOBAL_THEME_COLOR.$dark_text_color,
                    marginRight: 10,
                  }}>
                  <RenderUpdatedTime time={workspace?.updated_date as number} />
                </div>
                {quickAccessWorkspaceSlug ? (
                  <Button style={{ marginLeft: 10 }} onClick={handleSwitchWorkspace}>
                    🗂 Switch workspace
                  </Button>
                ) : (
                  user && (
                    <Button onClick={handleSetWorkspaceQuickAccess}>
                      {user?.selected_workspace === workspace?.id ||
                      (!user?.selected_workspace && workspace?.id === LOCAL_WORKSPACE_ID) ? (
                        <div>
                          <StarFilled style={{ color: '#FFE338' }} /> Quick access
                        </div>
                      ) : (
                        <div>
                          <StarOutlined /> Quick access
                        </div>
                      )}
                    </Button>
                  )
                )}
              </div>
            </div>
            <p style={{ textAlign: 'left', color: GLOBAL_THEME_COLOR.$dark_text_color }}>
              {workspace?.description}
            </p>
            <div style={{ width: 'fit-content' }}>
              <MemberAvatarsGroup members={workspace?.members || []} />
            </div>
            <div style={{ marginTop: 10 }}>
              <Tabs defaultActiveKey={tab} items={items} onChange={handleTabChanged} />
            </div>
          </React.Fragment>
        </LoadableContainer>
      </div>
    </HelmetWrapper>
  );
};

export default SelectedWorkspaceScreen;
