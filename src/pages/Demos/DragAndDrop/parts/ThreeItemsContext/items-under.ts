import {Happened, ThreeItems, threeItems} from '../three-items';
import {ThreeItemsRule} from '../ThreeItemsRule';

export type ItemsUnder = {readonly under: ThreeItemsRule; readonly items: ThreeItems};

type Switched = {readonly type: 'switched'; readonly to: ThreeItemsRule};

export type ItemsChange = Happened | Switched;

const fresh = (under: ThreeItemsRule): ItemsUnder => ({under, items: threeItems.untouched});

const switched = (to: ThreeItemsRule): Switched => ({type: 'switched', to});

const next = (kept: ItemsUnder, change: ItemsChange): ItemsUnder =>
  change.type === 'switched' ? fresh(change.to) : {...kept, items: threeItems.next(kept.items, change)};

export const itemsUnder = {fresh, switched, next};
