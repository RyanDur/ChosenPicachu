import {actions} from '@components/store';
import {NumberedLine, NamedLine} from './gameChat';
import {MissingLinesReason} from './missingLinesReason';

type Asked = {readonly type: 'asked'};
type Outdated = {readonly type: 'outdated'};
type Heard = {readonly type: 'heard'; readonly line: NamedLine};
type Answered = {readonly type: 'answered'; readonly lines: readonly NamedLine[]};
type Refused = {readonly type: 'refused'; readonly missing?: MissingLinesReason};
type KeptWhileWaiting = {readonly type: 'keptWhileWaiting'; readonly lines: readonly NumberedLine[]};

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
