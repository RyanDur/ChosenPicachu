import {ThreeItemsBehavior} from './three-items-behavior';

export type MovesBy = 'nothing' | 'the payload' | 'the held item';

type WhatTheListDoes = {
  readonly accepts: boolean;
  readonly movesBy: MovesBy;
  readonly makesRoom: boolean;
  readonly readsOnDragOver: boolean;
};

export const whatTheListDoes: Record<ThreeItemsBehavior, WhatTheListDoes> = {
  'refuses the drop': {accepts: false, movesBy: 'nothing', makesRoom: false, readsOnDragOver: false},
  'takes the drop': {accepts: true, movesBy: 'nothing', makesRoom: false, readsOnDragOver: false},
  'moves on the drop': {accepts: true, movesBy: 'the payload', makesRoom: false, readsOnDragOver: false},
  'moves on the drop, reading during the drag':
    {accepts: true, movesBy: 'the held item', makesRoom: false, readsOnDragOver: true},
  'makes room as we hover': {accepts: true, movesBy: 'nothing', makesRoom: true, readsOnDragOver: true}
};
