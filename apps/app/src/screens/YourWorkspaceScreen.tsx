/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { Redirect } from 'react-router';

import { LoadableContainer, SplashScreen } from '@/components';
import { Workspace } from '@/gql/graphql';
import { useWorkspaceStore } from '@/stores';

type Props = any;

const YourWorkspaceScreen = (props: Props) => {
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | undefined>(undefined);
  const { getQuickAccessWorkspace } = useWorkspaceStore();

  useEffect(() => {
    const init = async () => {
      const _workspace = await getQuickAccessWorkspace();
      setSelectedWorkspace(_workspace);
    };
    init();
  }, []);

  return (
    <LoadableContainer isLoading={!selectedWorkspace} loadComponent={<SplashScreen />}>
      <Redirect to={`/workspaces/${selectedWorkspace?.name}`} />
    </LoadableContainer>
  );
};

export default YourWorkspaceScreen;
