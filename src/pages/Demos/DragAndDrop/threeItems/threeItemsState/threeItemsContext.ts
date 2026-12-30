import {createContext, Dispatch} from 'react';
import {ThreeItemsChange, ThreeItems} from '../threeItems';

export type HeldThreeItems = {
  items: ThreeItems;
  dispatch: Dispatch<ThreeItemsChange>;
};

export const ThreeItemsContext = createContext<HeldThreeItems | undefined>(undefined);
