import React, { useMemo } from 'react';

import { AutoComplete, Input } from 'antd';
import Browser from 'webextension-polyfill';

import { shortenString } from '@/utils';

type Props = {
  windows: Browser.Windows.Window[];
};

const AddNewTabInput = ({ windows }: Props) => {
  const renderAutoCompleteTabItem = (title: string, url: number) => ({
    value: title,
    label: (
      <div
        style={{
          display: 'flex',
        }}>
        {shortenString(title, 20)}
        <span style={{ marginLeft: 20 }}>{shortenString(title, 100)}</span>
      </div>
    ),
  });

  const renderTitle = (title: string) => <span>{title}</span>;

  const options = useMemo(
    () =>
      windows.map(window => ({
        label: renderTitle('Active window'),
        options: (window.tabs || []).map(tab =>
          renderAutoCompleteTabItem(tab.title as any, tab.url as any)
        ),
      })),
    [windows]
  );

  return (
    <AutoComplete
      popupClassName="certain-category-search-dropdown"
      dropdownMatchSelectWidth={500}
      style={{ width: '100%' }}
      options={options}>
      <Input.Search size="large" placeholder="Search to add tab from active windows" />
    </AutoComplete>
  );
};

export default AddNewTabInput;
