import {ThreeItemsBehavior} from './threeItemsBehavior';

export type MoveSource = 'nothing' | 'the payload' | 'the held item';

type BehaviorTraits = {
  readonly accepts: boolean;
  readonly moveSource: MoveSource;
  readonly makesRoom: boolean;
  readonly marksQuarters: boolean;
  readonly readsOnDragOver: boolean;
  readonly fadesLiftedItem: boolean;
  readonly slidesMovedItem: boolean;
  readonly instruction: string;
};

const dropOntoAnother = 'drag one item onto another';

const liftAndCarry = 'lift an item and carry it';

const acrossItsNeighbor = 'drag an item across its neighbor';

const stillAndPlain =
  {
    makesRoom: false,
    marksQuarters: false,
    readsOnDragOver: false,
    fadesLiftedItem: false,
    slidesMovedItem: false,
    instruction: dropOntoAnother
  };

const makingRoom =
  {accepts: true, moveSource: 'nothing', makesRoom: true, readsOnDragOver: true, slidesMovedItem: false} as const;

const dropMoveTraits = {...stillAndPlain, accepts: true, moveSource: 'the held item', fadesLiftedItem: true} as const;

export const behaviorTraits: Record<ThreeItemsBehavior, BehaviorTraits> = {
  'refuses the drop': {...stillAndPlain, accepts: false, moveSource: 'nothing'},
  'takes the drop': {...stillAndPlain, accepts: true, moveSource: 'nothing'},
  'moves on the drop': {...stillAndPlain, accepts: true, moveSource: 'the payload'},
  'moves on the drop, reading during the drag':
    {...stillAndPlain, accepts: true, moveSource: 'the held item', readsOnDragOver: true},
  'makes room as we hover': {
    ...makingRoom,
    marksQuarters: true,
    fadesLiftedItem: false,
    instruction: dropOntoAnother
  },
  'makes room as we hover, leaving the lifted item as it is':
    {...makingRoom, marksQuarters: false, fadesLiftedItem: false, instruction: liftAndCarry},
  'makes room as we hover, fading the lifted item':
    {...makingRoom, marksQuarters: false, fadesLiftedItem: true, instruction: liftAndCarry},
  'makes room as we hover, the crossed neighbor sliding': {
    ...makingRoom,
    marksQuarters: false,
    fadesLiftedItem: true,
    slidesMovedItem: true,
    instruction: acrossItsNeighbor
  },
  'makes room as we hover, the crossed neighbor jumping':
    {...makingRoom, marksQuarters: false, fadesLiftedItem: true, instruction: acrossItsNeighbor},
  'moves on the drop, every moved item sliding':
    {...dropMoveTraits, slidesMovedItem: true},
  'moves on the drop, every moved item jumping':
    {...dropMoveTraits, slidesMovedItem: false}
};
