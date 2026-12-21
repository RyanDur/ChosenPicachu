import {Learned, Said} from './gameChat';
import {WhyLinesMissing} from './whyLinesMissing';

type Asked = {readonly type: 'asked'; readonly waiting: AbortSignal};
type Outdated = {readonly type: 'outdated'};
type Heard = {readonly type: 'heard'; readonly said: Said};
type Answered = {readonly type: 'answered'; readonly lines: readonly Said[]};
type Refused = {readonly type: 'refused'; readonly missing?: WhyLinesMissing};
type KeptWhileWaiting = {readonly type: 'keptWhileWaiting'; readonly lines: readonly Learned[]};

export type ChatChange = Asked | Outdated | Heard | Answered | Refused | KeptWhileWaiting;

export const chatChange = {
  asked: (waiting: AbortSignal): Asked => ({type: 'asked', waiting}),
  outdated: (): Outdated => ({type: 'outdated'}),
  heard: (said: Said): Heard => ({type: 'heard', said}),
  answered: (lines: readonly Said[]): Answered => ({type: 'answered', lines}),
  refused: (missing?: WhyLinesMissing): Refused => ({type: 'refused', missing}),
  keptWhileWaiting: (lines: readonly Learned[]): KeptWhileWaiting => ({type: 'keptWhileWaiting', lines})
};
