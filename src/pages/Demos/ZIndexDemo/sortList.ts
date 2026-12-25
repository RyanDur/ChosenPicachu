import type {ToggleEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import type {Page} from '@page';

type PageParts = Pick<Page, 'getComputedStyle' | 'IntersectionObserver'>;

const marginLeavingOutTheBars = (style: ReturnType<Page['getComputedStyle']>): string =>
  `-${style.getPropertyValue('--bars-reach-start-length')} 0px -${style.getPropertyValue('--bars-reach-end-length')} 0px`;

const closes = (list: HTMLElement) => (entries: IntersectionObserverEntry[], watcher: IntersectionObserver): void => {
  if (entries.slice(-1).some(latest => not(latest.isIntersecting))) {
    list.hidePopover();
    watcher.disconnect();
  }
};

const closesOnceItsButtonLeaves = (
  page: PageParts, {currentTarget: list, newState}: ToggleEvent<HTMLElement>
): void => {
  if (newState !== 'open') return;
  const sortBy = maybe(list.closest('.words-and-button')).mBind(row => maybe(row.querySelector('.sort-by')));
  maybe(page.IntersectionObserver).map(Watcher => sortBy.map(button => {
    const watcher = new Watcher(closes(list), {rootMargin: marginLeavingOutTheBars(page.getComputedStyle(button))});
    watcher.observe(button);
    list.addEventListener('toggle', () => watcher.disconnect(), {once: true});
  }));
};

export const sortList = (page: PageParts) => ({
  closesOnceItsButtonLeaves: (event: ToggleEvent<HTMLElement>): void => closesOnceItsButtonLeaves(page, event)
});
