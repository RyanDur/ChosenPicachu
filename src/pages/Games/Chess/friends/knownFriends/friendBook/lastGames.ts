import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import type {Friend} from '@components/lichess/otherPlayers';
import type {FriendsChange, LastGame, StopReason} from './friendsChange';

export type LastGameAnswer = LastGame | {readonly type: 'notKnown'};

export type LastGames = {
  readonly heard: ReadonlyMap<string, LastGame>;
  readonly stopReason: Maybe<StopReason>;
};

const atFirst: LastGames = {heard: new Map(), stopReason: nothing()};

const of = ({heard, stopReason}: LastGames, name: string): Maybe<LastGameAnswer> =>
  maybe<LastGameAnswer>(heard.get(name)).or(() => stopReason.map((): LastGameAnswer => ({type: 'notKnown'})));

const missingReason = ({stopReason}: LastGames): Maybe<StopReason> => stopReason;

const nextToAskAbout = ({heard, stopReason}: LastGames, shown: readonly Friend[]): Maybe<string> =>
  stopReason.either(
    () => nothing(),
    () => maybe(shown.find(({name}) => not(heard.has(name)))).map(({name}) => name)
  );

const reduce = reducers.fromSome<LastGames, FriendsChange>({
  asked: (lastGames): LastGames => ({...lastGames, stopReason: nothing()}),
  heard: (lastGames, {friend, lastPlayed}): LastGames =>
    ({...lastGames, heard: new Map([...lastGames.heard, [friend, lastPlayed]])}),
  stoppedAsking: (lastGames, {why}): LastGames => ({...lastGames, stopReason: some(why)})
});

export const lastGames = {atFirst, reduce, of, missingReason, nextToAskAbout};
