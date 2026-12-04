import {Dispatch, useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {Happened, ThreeItems} from '../three-items';
import {useThreeItemsRules} from '../ThreeItemsRules';
import {keptUnder} from './kept-under';
import {ThreeItemsKept} from './three-items-kept';

type ThreeItemsNow = {readonly items: ThreeItems; readonly dispatch: Dispatch<Happened>};

export const useThreeItems = (): ThreeItemsNow => {
  const under = useThreeItemsRules();
  const {kept, send} = maybe(useContext(ThreeItemsKept)).either(inContext => inContext, () => {
    throw new Error('useThreeItems is read outside ThreeItemsContext');
  });
  return {items: keptUnder.itemsUnder(kept, under), dispatch: happened => send({under, happened})};
};
