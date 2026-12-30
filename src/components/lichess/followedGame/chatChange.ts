import {actions} from '@components/store';
import {LearnedLine, NamedLine} from './gameChat';
import {MissingLinesReason} from './missingLinesReason';

type Asked = {readonly type: 'asked'};
type Outdated = {readonly type: 'outdated'};
type Heard = {readonly type: 'heard'; readonly line: NamedLine};
type Answered = {readonly type: 'answered'; readonly lines: readonly NamedLine[]};
type Refused = {readonly type: 'refused'; readonly missing?: MissingLinesReason};
type ShownLinesKept = {readonly type: 'shownLinesKept'; readonly lines: readonly LearnedLine[]};

export type ChatChange = Asked | Outdated | Heard | Answered | Refused | ShownLinesKept;

const change = actions.creatorsOf<ChatChange>();

export const chatChange = {
  asked: change('asked'),
  outdated: change('outdated'),
  heard: change('heard'),
  answered: change('answered'),
  refused: change('refused'),
  shownLinesKept: change('shownLinesKept')
};
