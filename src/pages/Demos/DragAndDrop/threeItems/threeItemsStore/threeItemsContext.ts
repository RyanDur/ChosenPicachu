import {createContext, Dispatch} from 'react';
import {ThreeItemsChange, ThreeItems} from '../threeItems';

export type ThreeItemsStore = {
  items: ThreeItems;
  dispatch: Dispatch<ThreeItemsChange>;
};

export const ThreeItemsContext = createContext<ThreeItemsStore | undefined>(undefined);
