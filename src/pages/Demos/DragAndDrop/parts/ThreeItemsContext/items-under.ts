import {actions} from '@components/store';
import {Happened, ThreeItems, threeItems} from '../three-items';
import {ThreeItemsBehavior, whatTheListDoes} from '../ThreeItemsBehavior';

export type ItemsUnder = {readonly under: ThreeItemsBehavior; readonly items: ThreeItems};

type Switched = {readonly type: 'switched'; readonly to: ThreeItemsBehavior};

export type ItemsChange = Happened | Switched;

const fresh = (under: ThreeItemsBehavior): ItemsUnder => ({under, items: threeItems.untouched(whatTheListDoes[under])});

const change = actions.creatorsOf<ItemsChange>();

const switched = change('switched');

const next = (kept: ItemsUnder, itemsChange: ItemsChange): ItemsUnder =>
  itemsChange.type === 'switched'
    ? fresh(itemsChange.to)
    : {...kept, items: threeItems.next(kept.items, itemsChange)};

export const itemsUnder = {fresh, switched, next};
