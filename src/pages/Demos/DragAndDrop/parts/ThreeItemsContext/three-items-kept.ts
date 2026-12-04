import {createContext, Dispatch} from 'react';
import {KeptUnder, Sent} from './kept-under';

export type ThreeItemsKept = {
  kept: KeptUnder;
  send: Dispatch<Sent>;
};

export const ThreeItemsKept = createContext<ThreeItemsKept | undefined>(undefined);
