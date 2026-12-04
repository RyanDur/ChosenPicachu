import {ThreeItemsRules} from './three-items-rules';
import {useThreeItemsRules} from './useThreeItemsRules';

type Handling = {
  readonly accepts: boolean;
  readonly moves: boolean;
  readonly makesRoom: boolean;
  readonly readsOnDragOver: boolean;
};

const handling: Record<ThreeItemsRules, Handling> = {
  'refuses the drop': {accepts: false, moves: false, makesRoom: false, readsOnDragOver: false},
  'takes the drop': {accepts: true, moves: false, makesRoom: false, readsOnDragOver: false},
  'moves on the drop': {accepts: true, moves: true, makesRoom: false, readsOnDragOver: false},
  'moves on the drop, reading during the drag': {accepts: true, moves: true, makesRoom: false, readsOnDragOver: true},
  'makes room as we hover': {accepts: true, moves: false, makesRoom: true, readsOnDragOver: true}
};

export const useThreeItemsHandling = (): Handling => handling[useThreeItemsRules()];
