import {actions, reducers} from '@components/store';
import {Square} from '../model';
import {FocusOnAnItem, KeyedFocus, keyedFocus} from './keyedFocus';

export type BoardFocus = KeyedFocus<Square>;

type BoardFocusChange =
  | {readonly type: 'stepped'; readonly from: Square; readonly to: Square}
  | {readonly type: 'sent'; readonly square: Square}
  | {readonly type: 'focusCameIn'};

const initial: BoardFocus = {timesTo: {}};

const on = (focus: BoardFocus, square: Square): FocusOnAnItem => keyedFocus.on(focus, square, square);

const reduce = reducers.from<BoardFocus, BoardFocusChange>({
  stepped: (focus, {from, to}): BoardFocus => from === to ? focus : keyedFocus.sentTo(focus, to),
  sent: (focus, {square}): BoardFocus => keyedFocus.sentTo(focus, square),
  focusCameIn: (focus): BoardFocus => keyedFocus.cameIn(focus)
});

const change = actions.creatorsOf<BoardFocusChange>();

const stepped = change('stepped');
const sent = change('sent');
const focusCameIn = change('focusCameIn');

export const boardFocus = {initial, reduce, on, stepped, sent, focusCameIn};
