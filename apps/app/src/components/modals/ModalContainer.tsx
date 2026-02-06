import React from 'react';

import GrantPermissionModal from './grant-permisison-modal';
import NewWorkspaceModal from './new-workspace-modal';
import SaveTabsModal from './save-tabs-modal';
import SnapActionModal from './snap-action-modal';
import SubscriptionModal from './subscription-modal';
import SuperSearchModal from './super-search-modal';
import UserHelpModal from './user-help-modal';

type Props = any;

const ModalContainer = (props: Props) => {
  return (
    <React.Fragment>
      <SaveTabsModal />
      <NewWorkspaceModal />
      <SuperSearchModal />
      <UserHelpModal />
      <SnapActionModal />
      <GrantPermissionModal />
      <SubscriptionModal />
    </React.Fragment>
  );
};

export default ModalContainer;
