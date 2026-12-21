import {actions} from '@components/store';
import {Happened, ThreeItems, threeItems} from '../three-items';
import {ThreeItemsBehavior, whatTheListDoes} from '../ThreeItemsBehavior';

export type ItemsUnder = {readonly under: ThreeItemsBehavior; readonly items: ThreeItems};

type Switched = {readonly type: 'switched'; readonly to: ThreeItemsBehavior};

export type ItemsChange = Happened | Switched;

const fresh = (under: ThreeItemsBehavior): ItemsUnder => ({under, items: threeItems.untouched(whatTheListDoes[under])});

const change = actions.creatorsOf<ItemsChange>();

const switched = change('switched');

const next = (kept: ItemsUnder, change: ItemsChange): ItemsUnder =>
  change.type === 'switched'
    ? fresh(change.to)
    : {...kept, items: threeItems.next(kept.items, change)};

export const itemsUnder = {fresh, switched, next};
