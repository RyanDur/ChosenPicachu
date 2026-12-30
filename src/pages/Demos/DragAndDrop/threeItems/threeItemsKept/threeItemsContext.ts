import {createContext, Dispatch} from 'react';
import {Happened, ThreeItems} from '../threeItems';

export type ThreeItemsKept = {
  items: ThreeItems;
  dispatch: Dispatch<Happened>;
};

export const ThreeItemsContext = createContext<ThreeItemsKept | undefined>(undefined);
