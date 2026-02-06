import React from 'react';
import { useParams } from 'react-router';

import {
  HelmetWrapper,
  LoadableContainer,
  RepositoryAppBar,
  RepositoryLayoutContent,
  SelectedRepositoryProvider,
  SplashScreen,
} from '@/components';
import { RenderAppExtensionLayoutBuilder } from '@/components/app-extensions';
import { NotFoundScreen } from '@/screens';
import { ViewMode, useWorkspaceRepositoryLoad } from '@/stores';

import { AddRepositoryTabsModal } from '../modals';
import DirectorySearchModal from '../modals/directory-search-modal';

type Props = any;

const RepositoryLayout = (props: Props) => {
  const { workspaceSlug, repositorySlug } = useParams<{
    workspaceSlug: string;
    repositorySlug: string;
  }>();
  const {
    repository,
    bannerImage,
    workspace,
    isLoadingWorkspace,
    isLoadingRepository,
    setRefreshing,
    readmeContent,
  } = useWorkspaceRepositoryLoad(workspaceSlug, repositorySlug);
  return (
    <HelmetWrapper
      title={`${
        isLoadingWorkspace || isLoadingRepository
          ? 'Loading repository...'
          : `${repository?.name} - ${workspace?.slug}/${repository?.slug}`
      }`}
      noBrandName>
      <LoadableContainer
        isLoading={isLoadingWorkspace || isLoadingRepository}
        loadComponent={<SplashScreen />}>
        <LoadableContainer isLoading={!repository || !workspace} loadComponent={<NotFoundScreen />}>
          <SelectedRepositoryProvider
            workspace={workspace}
            repository={repository}
            defaultViewMode={ViewMode.TableMode}
            loading={false}
            setLoading={() => {
              //
            }}
            setRefreshing={setRefreshing}>
            {values => (
              <React.Fragment>
                <RenderAppExtensionLayoutBuilder
                  values={values}
                  appBar={<RepositoryAppBar />}
                  content={
                    <RepositoryLayoutContent
                      bannerImage={bannerImage}
                      readmeContent={readmeContent}
                      repository={repository}
                    />
                  }
                />
                <DirectorySearchModal />
                <AddRepositoryTabsModal />
              </React.Fragment>
            )}
          </SelectedRepositoryProvider>
        </LoadableContainer>
      </LoadableContainer>
    </HelmetWrapper>
  );
};

export default RepositoryLayout;
