import {storageNews} from '@page/pageWindow';
import type {Tab} from './freshBrowser';

export const tabStorageNews = (tab: Tab) => (tell: () => void): (() => void) => storageNews.heardOn(tab, tell);
