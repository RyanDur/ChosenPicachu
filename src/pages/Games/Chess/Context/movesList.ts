import {maybe, not} from '@ryandur/sand';
import {actions, reducers} from '@components/store';

export type SentFocus = {readonly at: number; readonly times: number; readonly arrived: boolean};

export type MovesList = {readonly sentTo?: SentFocus};

export type MoveInTheList = {readonly focusKey: () => string; readonly takesTheFocus: () => boolean};

type MovesListChange =
  | {readonly type: 'sent'; readonly at: number}
  | {readonly type: 'focusCameIn'};

const initial: MovesList = {};

const timesSent = ({sentTo}: MovesList): number => maybe(sentTo).map(({times}) => times).orElse(0);

const sentAt = ({sentTo}: MovesList, at: number) =>
  maybe(sentTo).mBind(sent => maybe(sent.at === at ? sent : undefined));

const on = (list: MovesList, at: number): MoveInTheList => ({
  focusKey: () => sentAt(list, at).map(({times}) => `move sent ${times}`).orElse('move'),
  takesTheFocus: () => sentAt(list, at).map(({arrived}) => not(arrived)).orElse(false)
});

const reduce = reducers.from<MovesList, MovesListChange>({
  sent: (list, {at}): MovesList => ({...list, sentTo: {at, times: timesSent(list) + 1, arrived: false}}),
  focusCameIn: (list): MovesList => ({
    ...list,
    sentTo: maybe(list.sentTo).map((sent): SentFocus => ({...sent, arrived: true})).orElse(undefined)
  })
});

const change = actions.creatorsOf<MovesListChange>();

const sent = change('sent');
const focusCameIn = change('focusCameIn');

export const movesList = {initial, reduce, on, sent, focusCameIn};
