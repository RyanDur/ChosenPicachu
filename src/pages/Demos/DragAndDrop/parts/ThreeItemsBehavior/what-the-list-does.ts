import {ThreeItemsBehavior} from './three-items-behavior';

export type MovesBy = 'nothing' | 'the payload' | 'the held item';

type WhatTheListDoes = {
  readonly accepts: boolean;
  readonly movesBy: MovesBy;
  readonly makesRoom: boolean;
  readonly marksTheQuarters: boolean;
  readonly readsOnDragOver: boolean;
  readonly fadesTheLifted: boolean;
  readonly slidesTheMoved: boolean;
  readonly instruction: string;
};

const dropOntoAnother = 'drag one item onto another';

const liftAndCarry = 'lift an item and carry it';

const acrossItsNeighbor = 'drag an item across its neighbor';

const stillAndPlain =
  {
    makesRoom: false,
    marksTheQuarters: false,
    readsOnDragOver: false,
    fadesTheLifted: false,
    slidesTheMoved: false,
    instruction: dropOntoAnother
  };

const makingRoom =
  {accepts: true, movesBy: 'nothing', makesRoom: true, readsOnDragOver: true, slidesTheMoved: false} as const;

const movingOnTheDrop =
  {...stillAndPlain, accepts: true, movesBy: 'the held item', fadesTheLifted: true, instruction: acrossItsNeighbor} as const;

export const whatTheListDoes: Record<ThreeItemsBehavior, WhatTheListDoes> = {
  'refuses the drop': {...stillAndPlain, accepts: false, movesBy: 'nothing'},
  'takes the drop': {...stillAndPlain, accepts: true, movesBy: 'nothing'},
  'moves on the drop': {...stillAndPlain, accepts: true, movesBy: 'the payload'},
  'moves on the drop, reading during the drag':
    {...stillAndPlain, accepts: true, movesBy: 'the held item', readsOnDragOver: true},
  'makes room as we hover': {
    ...makingRoom,
    marksTheQuarters: true,
    fadesTheLifted: false,
    instruction: dropOntoAnother
  },
  'makes room as we hover, leaving the lifted item as it is':
    {...makingRoom, marksTheQuarters: false, fadesTheLifted: false, instruction: liftAndCarry},
  'makes room as we hover, fading the lifted item':
    {...makingRoom, marksTheQuarters: false, fadesTheLifted: true, instruction: liftAndCarry},
  'makes room as we hover, the crossed neighbor sliding': {
    ...makingRoom,
    marksTheQuarters: false,
    fadesTheLifted: true,
    slidesTheMoved: true,
    instruction: acrossItsNeighbor
  },
  'makes room as we hover, the crossed neighbor jumping':
    {...makingRoom, marksTheQuarters: false, fadesTheLifted: true, instruction: acrossItsNeighbor},
  'moves on the drop, every moved item sliding':
    {...movingOnTheDrop, slidesTheMoved: true},
  'moves on the drop, every moved item jumping':
    {...movingOnTheDrop, slidesTheMoved: false}
};
