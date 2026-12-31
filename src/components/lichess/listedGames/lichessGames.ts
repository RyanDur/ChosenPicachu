import {asyncFailure, asyncSuccess, maybe, Result} from '@ryandur/sand';
import {HTTPError} from '@transport';
import {FinishedGame, finishedGames} from './finishedGames';
import {GameListRequest} from './listedGame';
import {missingGamesReasons, MissingGamesReason, GameListFailure} from './missingGamesReasons';
import {OngoingGame, OngoingGames, ongoingGames} from './ongoingGames';

export type GameList = {readonly going: readonly OngoingGame[]} & (
  | {readonly type: 'all'; readonly finished: readonly FinishedGame[]; readonly hidden: readonly string[]}
  | {readonly type: 'onlyGoing'; readonly finished: readonly []; readonly why: MissingGamesReason}
);

const reasons: Partial<Record<HTTPError, GameListFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy'
};

// a game that ends between the two requests is in both answers
const notIn = (ended: readonly FinishedGame[], {going, hidden}: OngoingGames): OngoingGames => {
  const isGoing = (id: string): boolean => ended.every(over => over.id !== id);
  return {going: going.filter(({id}) => isGoing(id)), hidden: hidden.filter(isGoing)};
};

const gameListFailure = (error: HTTPError): GameListFailure => maybe(reasons[error]).orElse('silent');

const onlyGoing = (going: readonly OngoingGame[], reason: GameListFailure): Result.Async<GameList, GameListFailure> =>
  missingGamesReasons[reason]
    .map(why => asyncSuccess<GameList, GameListFailure>({type: 'onlyGoing', going, finished: [], why}))
    .orElse(asyncFailure(reason));

const list = (request: GameListRequest): Result.Async<GameList, GameListFailure> =>
  ongoingGames.list(request)
    .or(error => asyncFailure(gameListFailure(error)))
    .mBind(underWay => finishedGames.list(request)
      .map((ended): GameList => ({type: 'all', ...notIn(ended, underWay), finished: ended}))
      .or(error => onlyGoing(underWay.going, gameListFailure(error))));

export const lichessGames = {list};
