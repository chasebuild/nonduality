import BrowserDevService from '@/messaging/BrowserDevService';
import { PhantomRemoteService } from '@/messaging/PhantomRemoteService';
import { SafariDevRemoteService } from '@/messaging/SafariDevRemoteService';

export type BrowserDevServiceType =
  | BrowserDevService
  | SafariDevRemoteService
  | PhantomRemoteService;
