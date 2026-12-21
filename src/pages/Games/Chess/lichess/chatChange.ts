import {Said} from './gameChat';

type Asked = {readonly type: 'asked'};
type Outdated = {readonly type: 'outdated'};
type Heard = {readonly type: 'heard'; readonly said: Said};
type Answered = {readonly type: 'answered'; readonly lines: readonly Said[]};
type Refused = {readonly type: 'refused'};
type KeptWhileWaiting = {readonly type: 'keptWhileWaiting'; readonly lines: readonly Said[]};

export type ChatChange = Asked | Outdated | Heard | Answered | Refused | KeptWhileWaiting;

export const chatChange = {
  asked: (): Asked => ({type: 'asked'}),
  outdated: (): Outdated => ({type: 'outdated'}),
  heard: (said: Said): Heard => ({type: 'heard', said}),
  answered: (lines: readonly Said[]): Answered => ({type: 'answered', lines}),
  refused: (): Refused => ({type: 'refused'}),
  keptWhileWaiting: (lines: readonly Said[]): KeptWhileWaiting => ({type: 'keptWhileWaiting', lines})
};
