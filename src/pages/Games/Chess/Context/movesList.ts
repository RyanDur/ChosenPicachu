import {maybe, not} from '@ryandur/sand';
import {actions, reducers} from '@components/store';

type SentFocus = {readonly at: number; readonly arrived: boolean};

export type MovesList = {readonly sentTo?: SentFocus; readonly timesTo: Readonly<Record<number, number>>};

export type MoveInTheList = {readonly focusKey: () => string; readonly takesTheFocus: () => boolean};

type MovesListChange =
  | {readonly type: 'sent'; readonly at: number}
  | {readonly type: 'focusCameIn'};

const initial: MovesList = {timesTo: {}};

const timesSentTo = ({timesTo}: MovesList, at: number) => maybe(timesTo[at]);

const sentAt = ({sentTo}: MovesList, at: number) =>
  maybe(sentTo).mBind(sent => maybe(sent.at === at ? sent : undefined));

const on = (list: MovesList, at: number): MoveInTheList => ({
  focusKey: () => timesSentTo(list, at).map(times => `move sent ${times}`).orElse('move'),
  takesTheFocus: () => sentAt(list, at).map(({arrived}) => not(arrived)).orElse(false)
});

const reduce = reducers.from<MovesList, MovesListChange>({
  sent: (list, {at}): MovesList => ({
    sentTo: {at, arrived: false},
    timesTo: {...list.timesTo, [at]: timesSentTo(list, at).orElse(0) + 1}
  }),
  focusCameIn: (list): MovesList => ({
    ...list,
    sentTo: maybe(list.sentTo).map((sent): SentFocus => ({...sent, arrived: true})).orElse(undefined)
  })
});

const change = actions.creatorsOf<MovesListChange>();

const sent = change('sent');
const focusCameIn = change('focusCameIn');

export const movesList = {initial, reduce, on, sent, focusCameIn};
