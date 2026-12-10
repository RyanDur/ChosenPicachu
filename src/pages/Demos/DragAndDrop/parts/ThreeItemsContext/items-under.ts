import {Happened, ThreeItems, threeItems} from '../three-items';
import {ThreeItemsBehavior, whatTheListDoes} from '../ThreeItemsBehavior';

export type ItemsUnder = {readonly under: ThreeItemsBehavior; readonly items: ThreeItems};

type Switched = {readonly type: 'switched'; readonly to: ThreeItemsBehavior};

export type ItemsChange = Happened | Switched;

const fresh = (under: ThreeItemsBehavior): ItemsUnder => ({under, items: threeItems.untouched});

const switched = (to: ThreeItemsBehavior): Switched => ({type: 'switched', to});

const next = (kept: ItemsUnder, change: ItemsChange): ItemsUnder =>
  change.type === 'switched'
    ? fresh(change.to)
    : {...kept, items: threeItems.next(kept.items, change, whatTheListDoes[kept.under].slidesTheCrossed)};

export const itemsUnder = {fresh, switched, next};
