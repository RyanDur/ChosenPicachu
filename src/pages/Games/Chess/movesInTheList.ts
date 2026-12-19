import {maybe} from '@ryandur/sand';

const hiddenBy = (list: Element, head: Element, row: Element): number => {
  const {top, bottom} = row.getBoundingClientRect();
  const above = top - head.getBoundingClientRect().bottom;
  const below = bottom - (list.getBoundingClientRect().top + list.clientTop + list.clientHeight);
  return above < 0 ? Math.floor(above) : Math.max(0, Math.ceil(below));
};

const bringsIntoView = (card: Element, move: number): void => {
  maybe(card.querySelector('.moves-so-far')).map(list =>
    maybe(list.querySelector('.moves-head')).map(head =>
      maybe(list.querySelectorAll('.moves-listed button')[Math.max(0, move - 1)])
        .mBind(played => maybe(played.closest('tr')))
        .map(row => hiddenBy(list, head, row))
        .map(top => top !== 0 && list.scrollBy({top, behavior: 'instant'}))));
};

export const movesInTheList = {bringsIntoView};
