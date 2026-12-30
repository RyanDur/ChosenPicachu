import {settingValues, ParentPosition, Position} from '../../../readerSettings';

const all = settingValues.positions;

export type MeasureOrigin = 'nowhere' | 'own-place' | 'parent' | 'little-page' | 'view' | 'scroll-edge';

const measuredFrom = (position: Position, parentPosition: ParentPosition): MeasureOrigin => {
  const measuredFromBy: Record<Position, MeasureOrigin> = {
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
  measuredFrom: (position: Position, parentPosition: ParentPosition) => MeasureOrigin;
};

export const secondPosition: SecondPosition = {all, measuredFrom};
