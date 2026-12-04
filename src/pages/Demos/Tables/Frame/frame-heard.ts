import {Maybe, nothing, some} from '@ryandur/sand';
import {TableTold} from '../table-told';
import {FrameHeardChange} from './frame-heard-change';

export type FrameHeard =
  | {readonly kind: 'standingIn'}
  | {readonly kind: 'stood'}
  | {readonly kind: 'told'; readonly told: TableTold};

const initial: FrameHeard = {kind: 'standingIn'};

const reduce = (heard: FrameHeard, change: FrameHeardChange): FrameHeard => {
  switch (change.type) {
    case 'stood': return heard.kind === 'standingIn' ? {kind: 'stood'} : heard;
    case 'told': return {kind: 'told', told: change.told};
  }
};

const hasStood = (heard: FrameHeard): boolean => heard.kind !== 'standingIn';

const toldIn = (heard: FrameHeard): Maybe<TableTold> => heard.kind === 'told' ? some(heard.told) : nothing();

type FrameHeardModule = {
  initial: FrameHeard;
  reduce: (heard: FrameHeard, change: FrameHeardChange) => FrameHeard;
  hasStood: (heard: FrameHeard) => boolean;
  toldIn: (heard: FrameHeard) => Maybe<TableTold>;
};

export const frameHeard: FrameHeardModule = {initial, reduce, hasStood, toldIn};
