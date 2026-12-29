import {actions, reducers} from '@components/store';
import {FocusOnAnItem, KeyedFocus, keyedFocus} from './keyedFocus';

export type MovesFocus = KeyedFocus<number>;

type MovesFocusChange =
  | {readonly type: 'sent'; readonly at: number}
  | {readonly type: 'focusCameIn'};

const initial: MovesFocus = {timesTo: {}};

const on = (focus: MovesFocus, at: number): FocusOnAnItem => keyedFocus.on(focus, at, 'move');

const reduce = reducers.from<MovesFocus, MovesFocusChange>({
  sent: (focus, {at}): MovesFocus => keyedFocus.sentTo(focus, at),
  focusCameIn: (focus): MovesFocus => keyedFocus.cameIn(focus)
});

const change = actions.creatorsOf<MovesFocusChange>();

const sent = change('sent');
const focusCameIn = change('focusCameIn');

export const movesFocus = {initial, reduce, on, sent, focusCameIn};
