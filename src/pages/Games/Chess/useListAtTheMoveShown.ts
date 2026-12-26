import {RefObject, useLayoutEffect, useRef} from 'react';
import {maybe} from '@ryandur/sand';

type ListAtTheMoveShown = {
  readonly list: RefObject<HTMLElement | null>;
  readonly head: RefObject<HTMLTableCellElement | null>;
  readonly row: RefObject<HTMLTableRowElement | null>;
};

const hiddenBy = (list: Element, head: Element, row: Element): number => {
  const {top, bottom} = row.getBoundingClientRect();
  const above = top - head.getBoundingClientRect().bottom;
  const below = bottom - (list.getBoundingClientRect().top + list.clientTop + list.clientHeight);
  return above < 0 ? Math.floor(above) : Math.max(0, Math.ceil(below));
};

export const useListAtTheMoveShown = (stepsBack: number): ListAtTheMoveShown => {
  const list = useRef<HTMLElement>(null);
  const head = useRef<HTMLTableCellElement>(null);
  const row = useRef<HTMLTableRowElement>(null);

  useLayoutEffect(() => {
    maybe(list.current).map(scroller =>
      maybe(head.current).and(maybe(row.current)).map(([names, shown]) => {
        const top = hiddenBy(scroller, names, shown);
        // scrollIntoView would move the page too: Firefox has no `container: 'nearest'` to keep it to the list
        if (top !== 0) scroller.scrollBy({top, behavior: 'instant'});
      }));
  }, [stepsBack]);

  return {list, head, row};
};
