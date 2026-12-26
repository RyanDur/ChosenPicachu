import {maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';

export type SentFocus = {readonly at: number; readonly times: number; readonly arrived: boolean};

export type MovesList = {readonly isFollowing: boolean; readonly sentTo?: SentFocus};

type MovesListChange =
  | {readonly type: 'followed'}
  | {readonly type: 'followEnded'}
  | {readonly type: 'sent'; readonly at: number}
  | {readonly type: 'focusCameIn'};

const initial: MovesList = {isFollowing: false};

const timesSent = ({sentTo}: MovesList): number => maybe(sentTo).map(({times}) => times).orElse(0);

const reduce = reducers.from<MovesList, MovesListChange>({
  followed: (list): MovesList => ({...list, isFollowing: true}),
  followEnded: (list): MovesList => ({...list, isFollowing: false}),
  sent: (list, {at}): MovesList => ({...list, sentTo: {at, times: timesSent(list) + 1, arrived: false}}),
  focusCameIn: (list): MovesList => ({
    ...list,
    isFollowing: false,
    sentTo: maybe(list.sentTo).map((sent): SentFocus => ({...sent, arrived: true})).orElse(undefined)
  })
});

const change = actions.creatorsOf<MovesListChange>();

const followed = change('followed');
const followEnded = change('followEnded');
const sent = change('sent');
const focusCameIn = change('focusCameIn');

export const movesList = {initial, reduce, followed, followEnded, sent, focusCameIn};
