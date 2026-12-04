import {Happened, ThreeItems, threeItems} from '../three-items';
import {ThreeItemsRules} from '../ThreeItemsRules';

export type KeptUnder = {readonly under?: ThreeItemsRules; readonly items: ThreeItems};

export type Sent = {readonly under: ThreeItemsRules; readonly happened: Happened};

const fresh: KeptUnder = {items: threeItems.untouched};

const itemsUnder = ({under, items}: KeptUnder, now: ThreeItemsRules): ThreeItems =>
  under === now ? items : threeItems.untouched;

const next = (kept: KeptUnder, {under, happened}: Sent): KeptUnder =>
  ({under, items: threeItems.next(itemsUnder(kept, under), happened)});

export const keptUnder = {fresh, itemsUnder, next};
