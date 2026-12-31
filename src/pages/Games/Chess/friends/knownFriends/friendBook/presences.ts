import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import type {Presence, PresenceFailure} from '@components/lichess/otherPlayers';
import type {FriendsChange} from './friendsChange';

export type FriendStatus = Presence | 'notKnown';

export type Presences = {
  readonly seen: ReadonlyMap<string, FriendStatus>;
  readonly failure: Maybe<PresenceFailure>;
};

const atFirst: Presences = {seen: new Map(), failure: nothing()};

const of = ({seen, failure}: Presences, name: string): Maybe<FriendStatus> =>
  maybe(seen.get(name)).or(() => failure.map((): FriendStatus => 'notKnown'));

const missingReason = ({failure}: Presences): Maybe<PresenceFailure> => failure;

const yetToSee = ({seen, failure}: Presences, names: readonly string[]): readonly string[] =>
  failure.either(() => [], () => names.filter(name => not(seen.has(name))));

const reduce = reducers.fromSome<Presences, FriendsChange>({
  seen: (presences, {names, now}): Presences => ({...presences, seen: new Map([
    ...presences.seen, ...names.map((name): [string, FriendStatus] =>
      [name, maybe<FriendStatus>(now.get(name)).orElse('notKnown')])
  ])}),
  notSeen: (presences, {why}): Presences => ({...presences, failure: some(why)}),
  tabClosed: (): Presences => atFirst
});

export const presences = {atFirst, reduce, of, missingReason, yetToSee};
