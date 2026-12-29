import {createContext, Dispatch} from 'react';
import {Happened, ThreeItems} from '../threeItems';

export type ThreeItemsKept = {
  items: ThreeItems;
  dispatch: Dispatch<Happened>;
};

export const ThreeItemsKept = createContext<ThreeItemsKept | undefined>(undefined);
