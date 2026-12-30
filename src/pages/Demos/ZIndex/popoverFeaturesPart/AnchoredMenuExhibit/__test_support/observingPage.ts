import {freshBrowser, type Tab} from '@__test_support/freshBrowser';

export const observingPage = (): Tab => Object.assign(freshBrowser().tab(), {
  IntersectionObserver,
  getComputedStyle: () => ({getPropertyValue: () => '48px'})
});
