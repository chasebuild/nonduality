/* eslint-disable react-hooks/exhaustive-deps */
import React from 'react';

import RepositoryCardView from '@/components/repository-card-view';
import RepositoryTableView from '@/components/repository-table-view';
import { useRepositoryContext } from '@/hooks';
import { ViewMode } from '@/stores';

const BookmarkAppExtensionContent = () => {
  const { viewMode } = useRepositoryContext();
  return (
    <div>
      <React.Fragment>
        {viewMode === ViewMode.TableMode && <RepositoryTableView actionable />}
        {viewMode === ViewMode.CardMode && <RepositoryCardView />}
      </React.Fragment>
    </div>
  );
};

export default BookmarkAppExtensionContent;
