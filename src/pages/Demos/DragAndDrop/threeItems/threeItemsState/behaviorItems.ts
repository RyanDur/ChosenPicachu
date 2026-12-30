import {actions} from '@components/store';
import {ThreeItemsChange, ThreeItems, threeItems} from '../threeItems';
import {ThreeItemsBehavior, behaviorTraits} from '../threeItemsBehavior';

export type BehaviorItems = {readonly behavior: ThreeItemsBehavior; readonly items: ThreeItems};

type Switched = {readonly type: 'switched'; readonly to: ThreeItemsBehavior};

export type BehaviorItemsChange = ThreeItemsChange | Switched;

const fresh = (behavior: ThreeItemsBehavior): BehaviorItems =>
  ({behavior, items: threeItems.untouched(behaviorTraits[behavior])});

const change = actions.creatorsOf<BehaviorItemsChange>();

const switched = change('switched');

const next = (current: BehaviorItems, itemsChange: BehaviorItemsChange): BehaviorItems =>
  itemsChange.type === 'switched'
    ? fresh(itemsChange.to)
    : {...current, items: threeItems.next(current.items, itemsChange)};

export const behaviorItems = {fresh, switched, next};
