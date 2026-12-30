import type {MouseEvent} from 'react';
import {maybe, not, nothing, some} from '@ryandur/sand';
import type {Page} from '@page/pageWindow';

type PageParts = Pick<Page, 'getComputedStyle' | 'IntersectionObserver' | 'addEventListener' | 'removeEventListener'>;

const marginLeavingOutTheBars = (reachAtTheButton: ReturnType<Page['getComputedStyle']>): string =>
  `-${reachAtTheButton.getPropertyValue('--bars-reach-start-length')} 0px ` +
  `-${reachAtTheButton.getPropertyValue('--bars-reach-end-length')} 0px`;

const watches = (page: PageParts, Watcher: typeof IntersectionObserver, list: HTMLElement, button: Element): void => {
  if (not(button.isConnected)) return;
  const watching = new AbortController();
  const stops = (): void => {
    watching.abort();
    page.removeEventListener('resize', watchesTheNewReach);
    watcher.disconnect();
  };
  const watchesTheNewReach = (): void => {
    stops();
    watches(page, Watcher, list, button);
  };
  const watcher = new Watcher(entries => {
    if (entries.slice(-1).some(latest => not(latest.isIntersecting))) {
      list.hidePopover();
      stops();
    }
  }, {rootMargin: marginLeavingOutTheBars(page.getComputedStyle(button))});
  watcher.observe(button);
  page.addEventListener('resize', watchesTheNewReach);
  list.addEventListener('toggle', stops, {signal: watching.signal});
};

const closesOnceItsButtonLeaves = (page: PageParts, {currentTarget: button}: MouseEvent<HTMLButtonElement>): void => {
  maybe(page.IntersectionObserver).map(Watcher => maybe(button.popoverTargetElement)
    .mBind(list => list instanceof HTMLElement ? some(list) : nothing())
    .map(list => list.addEventListener('toggle', ({newState}) => {
      if (newState === 'open') watches(page, Watcher, list, button);
    }, {once: true})));
};

export const sortList = (page: PageParts) => ({
  closesOnceItsButtonLeaves: (event: MouseEvent<HTMLButtonElement>): void => closesOnceItsButtonLeaves(page, event)
});
