import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import type {Friend, Presence, PresenceFailure} from '@components/lichess/otherPlayers';
import type {FriendsChange} from './friendsChange';

export type FriendStatus = Presence | 'notKnown';

export type Presences = {
  readonly seen: ReadonlyMap<string, FriendStatus>;
  readonly failure: Maybe<PresenceFailure>;
};

const atFirst: Presences = {seen: new Map(), failure: nothing()};

const yetToSee = ({seen, failure}: Presences, shown: readonly Friend[]): readonly string[] => failure.either(
  () => [],
  () => shown.map(({name}) => name).filter(name => not(seen.has(name)))
);

const reduce = reducers.fromSome<Presences, FriendsChange>({
  seen: (presences, {names, now}): Presences => ({...presences, seen: new Map([
    ...presences.seen, ...names.map((name): [string, FriendStatus] =>
      [name, maybe<FriendStatus>(now.get(name)).orElse('notKnown')])
  ])}),
  notSeen: (presences, {why}): Presences => ({...presences, failure: some(why)}),
  tabLeft: (): Presences => atFirst
});

export const presences = {atFirst, reduce, yetToSee};
