import {actions, reducers} from '@components/store';
import {Square} from '@components/chess';
import {FocusOnAnItem, KeyedFocus, keyedFocus} from './keyedFocus';

export type BoardFocus = KeyedFocus<Square>;

type BoardFocusChange =
  | {readonly type: 'stepped'; readonly from: Square; readonly to: Square}
  | {readonly type: 'sent'; readonly square: Square}
  | {readonly type: 'cameIn'};

const initial: BoardFocus = {timesTo: {}};

const on = (focus: BoardFocus, square: Square): FocusOnAnItem => keyedFocus.on(focus, square, square);

const reduce = reducers.from<BoardFocus, BoardFocusChange>({
  stepped: (focus, {from, to}): BoardFocus => from === to ? focus : keyedFocus.sentTo(focus, to),
  sent: (focus, {square}): BoardFocus => keyedFocus.sentTo(focus, square),
  cameIn: (focus): BoardFocus => keyedFocus.cameIn(focus)
});

const change = actions.creatorsOf<BoardFocusChange>();

const stepped = change('stepped');
const sent = change('sent');
const cameIn = change('cameIn');

export const boardFocus = {initial, reduce, on, stepped, sent, cameIn};
