import {matchOn} from '@ryandur/sand';
import {inOrder, ParentPosition, Position} from '../ReaderSettings';

const all = inOrder.positions;

export type MeasuredFrom = 'nowhere' | 'own-place' | 'parent' | 'little-page' | 'view' | 'scroll-edge';

const matchPosition = matchOn([...all]);

const measuredFrom = (position: Position, parentPosition: ParentPosition): MeasuredFrom => matchPosition(position, {
  static: (): MeasuredFrom => 'nowhere',
  relative: (): MeasuredFrom => 'own-place',
  absolute: (): MeasuredFrom => parentPosition === 'positioned' ? 'parent' : 'little-page',
  fixed: (): MeasuredFrom => 'view',
  sticky: (): MeasuredFrom => 'scroll-edge'
}).orElse('nowhere');

type SecondPosition = {
  all: readonly Position[];
  measuredFrom: (position: Position, parentPosition: ParentPosition) => MeasuredFrom;
};

export const secondPosition: SecondPosition = {all, measuredFrom};
