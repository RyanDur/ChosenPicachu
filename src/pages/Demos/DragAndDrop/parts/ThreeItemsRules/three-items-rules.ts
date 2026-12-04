import {createContext} from 'react';

export type ThreeItemsRules = {
  readonly accepts: boolean;
  readonly moves: boolean;
  readonly makesRoom: boolean;
  readonly readsOnDragOver: boolean;
};

export const ThreeItemsRules = createContext<ThreeItemsRules | undefined>(undefined);
