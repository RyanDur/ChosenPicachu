import {Happened, ThreeItems, threeItems} from '../three-items';
import {ThreeItemsRules} from '../ThreeItemsRules';

export type ItemsUnder = {readonly under: ThreeItemsRules; readonly items: ThreeItems};

type Switched = {readonly type: 'switched'; readonly to: ThreeItemsRules};

export type ItemsChange = Happened | Switched;

const fresh = (under: ThreeItemsRules): ItemsUnder => ({under, items: threeItems.untouched});

const switched = (to: ThreeItemsRules): Switched => ({type: 'switched', to});

const next = (kept: ItemsUnder, change: ItemsChange): ItemsUnder =>
  change.type === 'switched' ? fresh(change.to) : {...kept, items: threeItems.next(kept.items, change)};

export const itemsUnder = {fresh, switched, next};
