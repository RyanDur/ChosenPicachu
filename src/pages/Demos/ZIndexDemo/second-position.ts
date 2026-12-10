import {unions} from '@components/unions';
import {inOrder, ParentPosition, Position} from '../ReaderSettings';

const all = inOrder.positions;

export type MeasuredFrom = 'nowhere' | 'own-place' | 'parent' | 'little-page' | 'view' | 'scroll-edge';

const measuredFrom = (position: Position, parentPosition: ParentPosition): MeasuredFrom =>
  unions.caseOf({position}, 'position', {
    static: (): MeasuredFrom => 'nowhere',
    relative: (): MeasuredFrom => 'own-place',
    absolute: (): MeasuredFrom => parentPosition === 'positioned' ? 'parent' : 'little-page',
    fixed: (): MeasuredFrom => 'view',
    sticky: (): MeasuredFrom => 'scroll-edge'
  });

type SecondPosition = {
  all: readonly Position[];
  measuredFrom: (position: Position, parentPosition: ParentPosition) => MeasuredFrom;
};

export const secondPosition: SecondPosition = {all, measuredFrom};
