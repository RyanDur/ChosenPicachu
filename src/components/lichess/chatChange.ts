import {actions} from '@components/store';
import {Learned, Said} from './gameChat';
import {WhyLinesMissing} from './whyLinesMissing';

type Asked = {readonly type: 'asked'};
type Outdated = {readonly type: 'outdated'};
type Heard = {readonly type: 'heard'; readonly said: Said};
type Answered = {readonly type: 'answered'; readonly lines: readonly Said[]};
type Refused = {readonly type: 'refused'; readonly missing?: WhyLinesMissing};
type KeptWhileWaiting = {readonly type: 'keptWhileWaiting'; readonly lines: readonly Learned[]};

export type ChatChange = Asked | Outdated | Heard | Answered | Refused | KeptWhileWaiting;

const change = actions.creatorsOf<ChatChange>();

export const chatChange = {
  asked: change('asked'),
  outdated: change('outdated'),
  heard: change('heard'),
  answered: change('answered'),
  refused: change('refused'),
  keptWhileWaiting: change('keptWhileWaiting')
};
