import {createContext, Dispatch} from 'react';
import {Happened, ThreeItems} from '../three-items';

export type ThreeItemsKept = {
  items: ThreeItems;
  dispatch: Dispatch<Happened>;
};

export const ThreeItemsKept = createContext<ThreeItemsKept | undefined>(undefined);
