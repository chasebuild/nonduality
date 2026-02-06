/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';

import { Workspace } from '@/gql/graphql';
import { useWorkspaceStore } from '@/stores';

export const useLoadWorkspaceById = (workspaceId: string | undefined | null) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [workspace, setWorkspace] = useState<Workspace | undefined | null>();
  const { fetchWorkspaceById, isRefreshing } = useWorkspaceStore();

  useEffect(() => {
    const initWorkspace = async () => {
      if (!workspaceId) return;
      setIsLoading(true);
      try {
        const fetchedWorkspace = await fetchWorkspaceById(workspaceId);
        if (!fetchedWorkspace) return;
        setWorkspace(fetchedWorkspace);
      } catch (error) {
        console.log(error);
      }
      setIsLoading(false);
    };
    initWorkspace();
  }, [isRefreshing, workspaceId]);

  return { workspace, isLoading };
};
