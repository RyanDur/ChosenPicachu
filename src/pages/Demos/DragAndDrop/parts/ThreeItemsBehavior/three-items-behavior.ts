import {createContext} from 'react';

export type ThreeItemsBehavior =
  | 'refuses the drop'
  | 'takes the drop'
  | 'moves on the drop'
  | 'moves on the drop, reading during the drag'
  | 'makes room as we hover'
  | 'makes room as we hover, leaving the lifted item as it is'
  | 'makes room as we hover, fading the lifted item'
  | 'makes room as we hover, the crossed neighbor sliding'
  | 'makes room as we hover, the crossed neighbor jumping'
  | 'moves on the drop, every moved item sliding'
  | 'moves on the drop, every moved item jumping';

export const ThreeItemsBehavior = createContext<ThreeItemsBehavior | undefined>(undefined);
