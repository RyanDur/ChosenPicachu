import {actions} from '@components/store';
import type {ReadFailure} from '@components/lichess';
import type {
  FollowFailure, FriendList, FriendListFailure, FriendPresences, PresenceFailure, RatedPlayers, SearchFailure
} from '@components/lichess/otherPlayers';

export type MissingFriendsReason = Exclude<FriendListFailure, 'signInEnded'>;

export type StopReason = Exclude<ReadFailure, 'unreadable' | 'signInEnded'>;

export type LastGame =
  | {readonly type: 'played'; readonly at: number}
  | {readonly type: 'never'}
  | {readonly type: 'unreadable'};

export type Finding =
  | {readonly type: 'found'; readonly term: string; readonly names: readonly string[]}
  | {readonly type: 'notFound'; readonly term: string; readonly why: SearchFailure};

export type RefusalReason = FollowFailure | 'signedOut';

export type FriendsChange =
  | {readonly type: 'asked'}
  | {readonly type: 'listed'; readonly listed: FriendList}
  | {readonly type: 'notListed'; readonly why: MissingFriendsReason}
  | {readonly type: 'heard'; readonly friend: string; readonly lastPlayed: LastGame}
  | {readonly type: 'stoppedAsking'; readonly why: StopReason}
  | {readonly type: 'seen'; readonly names: readonly string[]; readonly now: FriendPresences}
  | {readonly type: 'notSeen'; readonly why: PresenceFailure}
  | {readonly type: 'searchStarted'}
  | {readonly type: 'searched'; readonly finding: Finding}
  | {readonly type: 'rated'; readonly rated: RatedPlayers}
  | {readonly type: 'notRated'; readonly why: SearchFailure}
  | {readonly type: 'followApprovalNeeded'}
  | {readonly type: 'followAsked'; readonly name: string}
  | {readonly type: 'followRefused'; readonly name: string; readonly why: RefusalReason}
  | {readonly type: 'followed'; readonly name: string}
  | {readonly type: 'typed'; readonly text: string}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly written: string}
  | {readonly type: 'searchWritten'; readonly search: string}
  | {readonly type: 'tabClosed'};

const change = actions.creatorsOf<FriendsChange>();

export const friendsChange = {
  asked: change('asked'),
  listed: change('listed'),
  notListed: change('notListed'),
  heard: change('heard'),
  stoppedAsking: change('stoppedAsking'),
  seen: change('seen'),
  notSeen: change('notSeen'),
  searchStarted: change('searchStarted'),
  searched: change('searched'),
  rated: change('rated'),
  notRated: change('notRated'),
  followApprovalNeeded: change('followApprovalNeeded'),
  followAsked: change('followAsked'),
  followRefused: change('followRefused'),
  followed: change('followed'),
  typed: change('typed'),
  addressChanged: change('addressChanged'),
  searchWritten: change('searchWritten'),
  tabClosed: change('tabClosed')
};
