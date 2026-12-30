import {ThreeItemsBehavior} from './threeItemsBehavior';

export type MoveSource = 'nothing' | 'the payload' | 'the held item';

type BehaviorTraits = {
  readonly accepts: boolean;
  readonly moveSource: MoveSource;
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
  {accepts: true, moveSource: 'nothing', makesRoom: true, readsOnDragOver: true, slidesTheMoved: false} as const;

const movingOnTheDrop = {...stillAndPlain, accepts: true, moveSource: 'the held item', fadesTheLifted: true} as const;

export const behaviorTraits: Record<ThreeItemsBehavior, BehaviorTraits> = {
  'refuses the drop': {...stillAndPlain, accepts: false, moveSource: 'nothing'},
  'takes the drop': {...stillAndPlain, accepts: true, moveSource: 'nothing'},
  'moves on the drop': {...stillAndPlain, accepts: true, moveSource: 'the payload'},
  'moves on the drop, reading during the drag':
    {...stillAndPlain, accepts: true, moveSource: 'the held item', readsOnDragOver: true},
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
