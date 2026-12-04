import {Maybe, nothing, some} from '@ryandur/sand';
import {TableTold} from '../table-told';
import {FrameHeardChange} from './frame-heard-change';

export type FrameHeard =
  | {readonly kind: 'unheard'}
  | {readonly kind: 'told'; readonly told: TableTold};

const initial: FrameHeard = {kind: 'unheard'};

const reduce = (_: FrameHeard, change: FrameHeardChange): FrameHeard => {
  switch (change.type) {
    case 'told': return {kind: 'told', told: change.told};
  }
};

const toldIn = (heard: FrameHeard): Maybe<TableTold> => heard.kind === 'told' ? some(heard.told) : nothing();

type FrameHeardModule = {
  initial: FrameHeard;
  reduce: (heard: FrameHeard, change: FrameHeardChange) => FrameHeard;
  toldIn: (heard: FrameHeard) => Maybe<TableTold>;
};

export const frameHeard: FrameHeardModule = {initial, reduce, toldIn};
