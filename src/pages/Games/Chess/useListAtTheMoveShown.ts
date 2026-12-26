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
  if (above <= -1) return Math.floor(above);
  return below >= 1 ? Math.ceil(below) : 0;
};

export const useListAtTheMoveShown = (stepsBack: number, chatIsIn: boolean): ListAtTheMoveShown => {
  const list = useRef<HTMLElement>(null);
  const head = useRef<HTMLTableCellElement>(null);
  const row = useRef<HTMLTableRowElement>(null);

  // the chat arrives after the list has opened and takes some of its height; a list at its end keeps its end
  const chatCutsItShort = stepsBack > 0 && chatIsIn;

  useLayoutEffect(() => {
    maybe(list.current).map(scroller =>
      maybe(head.current).and(maybe(row.current)).map(([names, shown]) => {
        const top = hiddenBy(scroller, names, shown);
        // scrollIntoView would move the page too: Firefox has no `container: 'nearest'` to keep it to the list
        if (top !== 0) scroller.scrollBy({top, behavior: 'instant'});
      }));
  }, [stepsBack, chatCutsItShort]);

  return {list, head, row};
};
