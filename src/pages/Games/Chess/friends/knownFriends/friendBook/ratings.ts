import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import type {Friend, RatedPlayers, SearchFailure} from '@components/lichess/otherPlayers';
import type {FriendsChange} from './friendsChange';

export type Ratings = {
  readonly rated: RatedPlayers;
  readonly failure: Maybe<SearchFailure>;
};

const atFirst: Ratings = {rated: new Map(), failure: nothing()};

const of = ({rated}: Ratings, name: string): Maybe<Friend> => maybe(rated.get(name));

const missingReason = ({failure}: Ratings): Maybe<SearchFailure> => failure;

const yetToRate = ({rated, failure}: Ratings, names: readonly string[]): readonly string[] =>
  failure.either(() => [], () => names.filter(name => not(rated.has(name))));

const withoutFailure = (ratings: Ratings): Ratings => ({...ratings, failure: nothing()});

const reduce = reducers.fromSome<Ratings, FriendsChange>({
  rated: (ratings, {rated}): Ratings => ({...ratings, rated: new Map([...ratings.rated, ...rated])}),
  notRated: (ratings, {why}): Ratings => ({...ratings, failure: some(why)}),
  tabClosed: (): Ratings => atFirst
});

export const ratings = {atFirst, reduce, of, missingReason, yetToRate, withoutFailure};
