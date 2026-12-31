import {reducers} from '@components/store';
import {unions} from '@components/unions';
import type {FollowFailure} from '@components/lichess/otherPlayers';
import type {FriendsChange, RefusalReason} from './friendsChange';

export type UnaddedReason = Exclude<FollowFailure, 'signInEnded' | 'notPermitted'>;

export type FollowAttempt =
  | {readonly type: 'nobody'}
  | {readonly type: 'needsApproval'}
  | {readonly type: 'asking'; readonly name: string; readonly isTypedOver: boolean}
  | {readonly type: 'followed'; readonly name: string}
  | {readonly type: 'notAdded'; readonly name: string; readonly why: UnaddedReason};

const atFirst: FollowAttempt = {type: 'nobody'};

const refusalOutcomes: Record<RefusalReason, (name: string) => FollowAttempt> = {
  notPermitted: () => ({type: 'needsApproval'}),
  busy: name => ({type: 'notAdded', name, why: 'busy'}),
  tooManyLately: name => ({type: 'notAdded', name, why: 'tooManyLately'}),
  listFull: name => ({type: 'notAdded', name, why: 'listFull'}),
  notAdded: name => ({type: 'notAdded', name, why: 'notAdded'}),
  silent: name => ({type: 'notAdded', name, why: 'silent'}),
  signInEnded: () => atFirst,
  signedOut: () => atFirst
};

const reduce = reducers.fromSome<FollowAttempt, FriendsChange>({
  followApprovalNeeded: (): FollowAttempt => ({type: 'needsApproval'}),
  followAsked: (_, {name}): FollowAttempt => ({type: 'asking', name, isTypedOver: false}),
  followRefused: (_, {name, why}): FollowAttempt => refusalOutcomes[why](name),
  typed: (attempt): FollowAttempt => unions.someCaseOf(attempt, {
    asking: (asking): FollowAttempt => ({...asking, isTypedOver: true})
  }).orElse(atFirst),
  tabClosed: (): FollowAttempt => atFirst
});

export const followAttempt = {atFirst, reduce};
