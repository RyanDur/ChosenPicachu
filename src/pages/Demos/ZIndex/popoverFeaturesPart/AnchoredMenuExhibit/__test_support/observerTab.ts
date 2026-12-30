import {freshBrowser, type Tab} from '@__test_support/freshBrowser';

export const observerTab = (): Tab => Object.assign(freshBrowser().tab(), {IntersectionObserver});
