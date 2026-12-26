import {actions, reducers} from '@components/store';
import {FocusOnAnItem, KeyedFocus, keyedFocus} from './keyedFocus';

export type MovesList = KeyedFocus<number>;

type MovesListChange =
  | {readonly type: 'sent'; readonly at: number}
  | {readonly type: 'focusCameIn'};

const initial: MovesList = {timesTo: {}};

const on = (list: MovesList, at: number): FocusOnAnItem => keyedFocus.on(list, at, 'move');

const reduce = reducers.from<MovesList, MovesListChange>({
  sent: (list, {at}): MovesList => keyedFocus.sentTo(list, at),
  focusCameIn: (list): MovesList => keyedFocus.cameIn(list)
});

const change = actions.creatorsOf<MovesListChange>();

const sent = change('sent');
const focusCameIn = change('focusCameIn');

export const movesList = {initial, reduce, on, sent, focusCameIn};
