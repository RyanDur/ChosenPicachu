import {inOrder, ParentPosition, Position} from '../../../readerSettings';

const all = inOrder.positions;

export type MeasuredFrom = 'nowhere' | 'own-place' | 'parent' | 'little-page' | 'view' | 'scroll-edge';

const measuredFrom = (position: Position, parentPosition: ParentPosition): MeasuredFrom => {
  const measuredFromBy: Record<Position, MeasuredFrom> = {
    static: 'nowhere',
    relative: 'own-place',
    absolute: parentPosition === 'positioned' ? 'parent' : 'little-page',
    fixed: 'view',
    sticky: 'scroll-edge'
  };
  return measuredFromBy[position];
};

type SecondPosition = {
  all: readonly Position[];
  measuredFrom: (position: Position, parentPosition: ParentPosition) => MeasuredFrom;
};

export const secondPosition: SecondPosition = {all, measuredFrom};
