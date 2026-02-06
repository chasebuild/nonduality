/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { Redirect } from 'react-router';

import { LoadableContainer, SplashScreen } from '@/components';
import { localWorkspace } from '@/constants';
import { Workspace } from '@/gql/graphql';
import { useAuthStore, useWorkspaceStore } from '@/stores';

type Props = any;

const WorkspaceRedirectScreen = (props: Props) => {
  const [workspace, setWorkspace] = useState<Workspace | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { fetchWorkspaceById } = useWorkspaceStore();

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      let _workspace = localWorkspace;
      try {
        if (user?.selected_workspace) {
          const fetchedWorkspace = await fetchWorkspaceById(user?.selected_workspace as any);
          if (fetchedWorkspace) _workspace = fetchedWorkspace;
        }
      } catch (error) {
        console.log(error);
      }
      setWorkspace(_workspace);
      setLoading(false);
    };
    init();
  }, [user]);

  return (
    <LoadableContainer isLoading={loading} loadComponent={<SplashScreen />}>
      <Redirect to={`workspace/${workspace?.slug || localWorkspace.slug}`} />
    </LoadableContainer>
  );
};

export default WorkspaceRedirectScreen;
