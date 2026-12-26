import {maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {Square} from '../model';

export type BoardFocus = {readonly square?: Square; readonly timesTo: Readonly<Partial<Record<Square, number>>>};

export type SquareFocus = {readonly focusKey: () => string; readonly takesTheFocus: () => boolean};

type BoardFocusChange =
  | {readonly type: 'stepped'; readonly from: Square; readonly to: Square}
  | {readonly type: 'sent'; readonly square: Square};

const initial: BoardFocus = {timesTo: {}};

const timesSentTo = ({timesTo}: BoardFocus, square: Square) => maybe(timesTo[square]);

const sentTo = (focus: BoardFocus, square: Square): BoardFocus => ({
  square,
  timesTo: {...focus.timesTo, [square]: timesSentTo(focus, square).orElse(0) + 1}
});

const on = (focus: BoardFocus, square: Square): SquareFocus => ({
  focusKey: () => timesSentTo(focus, square).map(times => `${square} sent ${times}`).orElse(square),
  takesTheFocus: () => focus.square === square
});

const reduce = reducers.from<BoardFocus, BoardFocusChange>({
  stepped: (focus, {from, to}): BoardFocus => from === to ? focus : sentTo(focus, to),
  sent: (focus, {square}): BoardFocus => sentTo(focus, square)
});

const change = actions.creatorsOf<BoardFocusChange>();

const stepped = change('stepped');
const sent = change('sent');

export const boardFocus = {initial, reduce, on, stepped, sent};
