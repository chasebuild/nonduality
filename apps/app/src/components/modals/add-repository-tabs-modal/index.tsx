import React, { useMemo, useState } from 'react';
import ReactLoading from 'react-loading';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Divider, Input, Tooltip } from 'antd';

import { LoadableContainer } from '@/components';
import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { RepositoryTab } from '@/gql/graphql';
import { queryOpenGraphMetadata } from '@/graphql';
import { useRepositoryContext } from '@/hooks';
import { apolloClient } from '@/services/ApolloService';
import { useModalStore, useRepositoryStore, useSnackbarStore, useWorkspaceStore } from '@/stores';
import { makeid } from '@/utils';

import ReusableModalWrapper from '../ReusableModalWrapper';

type Props = any;

const AddRepositoryTabsModal = (props: Props) => {
  const { enqueueNotification } = useSnackbarStore();
  const { closeModal } = useModalStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { repository, onRefresh } = useRepositoryContext();
  const { setRepositoryTabs } = useRepositoryStore();
  const { setRefreshing } = useWorkspaceStore();
  const [tabUrls, setTabUrls] = useState<string[]>(['']);

  const handleSubmit = async () => {
    if (!repository) return;
    setLoading(true);
    try {
      const repositoryTabs: RepositoryTab[] = [];
      for (const tabUrl of tabUrls) {
        const { data } = await apolloClient.query({
          query: queryOpenGraphMetadata,
          fetchPolicy: 'cache-first',
          variables: {
            websiteUrl: tabUrl,
          },
        });
        const og = JSON.parse(data.queryOpenGraphMetadata.message);
        repositoryTabs.push({
          id: makeid(15),
          favIconUrl: og.ogImage?.[0].url,
          description: og.ogDescription,
          url: tabUrl,
          title: og.ogTitle || tabUrl,
          parentDirectory: undefined,
          customName: '',
          labels: [],
          pinned: [],
        });
      }
      /** Don't have to cover the case of repository directories */
      const [updatedTabs, updatedDirectories] = [
        repository.tabs.concat(repositoryTabs),
        repository.directories,
      ];
      await setRepositoryTabs(repository, updatedTabs, updatedDirectories);
      await enqueueNotification({
        name: 'Finished adding tabs',
        description: 'Successfully adding tabs from web',
        type: 'Success',
      });
      onRefresh();
      setTabUrls(['']);
      setRefreshing();
    } catch (error) {
      await enqueueNotification({
        name: 'Error adding tabs',
        description: 'Error adding tabs from web',
        type: 'Error',
      });
    }
    setLoading(false);
    closeModal();
  };

  const handleAddMoreItem = () => {
    setTabUrls(urls => (urls = urls.concat([''])));
  };

  const handleFieldChanged = async (index: number, value: string) => {
    const _items: string[] = [];
    for (let indx = 0; indx < tabUrls.length; indx++) {
      if (indx === index) {
        _items.push(value);
      } else {
        _items.push(tabUrls[indx]);
      }
    }
    setTabUrls(_items);
  };

  const handleRemoveItem = (index: number) => {
    const _items: string[] = [];
    for (let indx = 0; indx < tabUrls.length; indx++) {
      if (indx !== index) {
        _items.push(tabUrls[indx]);
      }
    }
    setTabUrls(_items);
  };

  const disabled = useMemo(() => {
    for (const item of tabUrls) {
      if (item === '') {
        return true;
      }
    }
    return false;
  }, [tabUrls]);

  return (
    <ReusableModalWrapper
      width={600}
      title={<div>Add repository tabs</div>}
      modalName="addRepositoryTabs"
      okText="Add"
      cancelText="Cancel"
      okButtonDisabled={disabled}
      onCancel={closeModal}
      onOk={handleSubmit}>
      <LoadableContainer
        isLoading={loading}
        loadComponent={
          <div style={{ ...MIDDLE_STYLE }}>
            <ReactLoading
              type={'cylon'}
              color={GLOBAL_THEME_COLOR.$highlight_color}
              height={'10%'}
              width={'10%'}
            />
          </div>
        }>
        <div style={{ paddingTop: 20 }}>
          {tabUrls.map((url, index) => (
            <Input
              size="large"
              style={{ marginBottom: 10, backgroundColor: GLOBAL_THEME_COLOR.$background_color }}
              value={url}
              onChange={e => handleFieldChanged(index, e.target.value)}
              placeholder="Enter tab url"
              suffix={
                index > 0 ? (
                  <Tooltip title="Remove item">
                    <DeleteOutlined
                      style={{ color: GLOBAL_THEME_COLOR.$love_color }}
                      onClick={() => handleRemoveItem(index)}
                    />
                  </Tooltip>
                ) : (
                  <></>
                )
              }
            />
          ))}
          <Divider />
          <Button type="primary" style={{ width: '100%' }} size="large" onClick={handleAddMoreItem}>
            <PlusOutlined />
            Add more tab
          </Button>
        </div>
      </LoadableContainer>
    </ReusableModalWrapper>
  );
};

export default AddRepositoryTabsModal;
