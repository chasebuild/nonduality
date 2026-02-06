import Browser from 'webextension-polyfill';

export type WindowRepositoryTab = Browser.Tabs.Tab & {
  customName?: string;
};
