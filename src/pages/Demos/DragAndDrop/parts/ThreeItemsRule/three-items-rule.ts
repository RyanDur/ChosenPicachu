import {createContext} from 'react';

export type ThreeItemsRule =
  | 'refuses the drop'
  | 'takes the drop'
  | 'moves on the drop'
  | 'moves on the drop, reading during the drag'
  | 'makes room as we hover';

export const ThreeItemsRule = createContext<ThreeItemsRule | undefined>(undefined);
