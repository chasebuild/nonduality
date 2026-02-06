/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';

import { Repository } from '@/gql/graphql';
import { useRepositoryStore, useWorkspaceStore } from '@/stores';

export const useLoadWorkspaceRepositories = (
  workspaceId: string | undefined | null,
  dependencies: any[] = []
) => {
  const { fetchRepositories } = useRepositoryStore();
  const { isRefreshing } = useWorkspaceStore();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [repositories, setRepositories] = useState<Repository[]>([]);

  useEffect(() => {
    const initWorkspace = async () => {
      if (workspaceId) {
        setIsLoading(true);
        const fetchedRepositories = await fetchRepositories(workspaceId);
        setRepositories(fetchedRepositories);
        setIsLoading(false);
      }
    };
    initWorkspace();
  }, [isRefreshing, workspaceId, ...dependencies]);

  return { repositories, isLoading };
};
