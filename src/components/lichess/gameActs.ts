import {Result} from '@ryandur/sand';
import type {Move} from '@components/chess';
import type {Clock} from '@components/chess/clock';
import type {LichessBrowser} from './lichessBrowser';
import {GameList, GameListFailure, lichessGames} from './listedGames';
import {GameActionFailure, onlineGame, StartedGame, StartFailure} from './onlineGame';
import type {PlayerAccess} from './playerAccess';
import type {PlayerRequest} from './playerRequest';
import {ColorChoice, sideToPlay} from './sideToPlay';

export type ComputerGameTerms = {readonly level: number; readonly color: ColorChoice; readonly clock?: Clock};

type PlayersMove = {readonly id: string; readonly move: Move};

type PlayersLine = {readonly id: string; readonly words: string};

type PlayersGame = StartedGame & {readonly player: string};

export type GameActs = {
  readonly startsComputerGame: (terms: ComputerGameTerms) => Result.Async<PlayersGame, StartFailure>;
  readonly playsMove: (move: PlayersMove) => Result.Async<void, GameActionFailure>;
  readonly resignsGame: (id: string) => Result.Async<void, GameActionFailure>;
  readonly agreesToDraw: (id: string) => Result.Async<void, GameActionFailure>;
  readonly declinesDraw: (id: string) => Result.Async<void, GameActionFailure>;
  readonly saysInGame: (line: PlayersLine) => Result.Async<void, GameActionFailure>;
  readonly listsGames: (leaving: AbortSignal) => Result.Async<GameList, GameListFailure>;
};

type GameNeeds = Omit<PlayerRequest, 'token'> & {
  readonly access: Pick<PlayerAccess, 'sends' | 'reads'>;
  readonly crypto: LichessBrowser['crypto'];
};

export const gameActs = ({access, crypto, lichess, lichessRequests}: GameNeeds): GameActs => ({
  startsComputerGame: ({color, ...terms}) => access.sends<PlayersGame, StartFailure>(({token, name}) =>
    onlineGame.startAgainstComputer({
      ...terms, side: sideToPlay.from(color, crypto), lichess, lichessRequests, token
    }).map((started): PlayersGame => ({...started, player: name}))),
  playsMove: move => access.sends<void, GameActionFailure>(({token}) =>
    onlineGame.play({...move, lichess, lichessRequests, token})),
  resignsGame: id => access.sends<void, GameActionFailure>(({token}) =>
    onlineGame.resign({id, lichess, lichessRequests, token})),
  agreesToDraw: id => access.sends<void, GameActionFailure>(({token}) =>
    onlineGame.agreesToDraw({id, lichess, lichessRequests, token})),
  declinesDraw: id => access.sends<void, GameActionFailure>(({token}) =>
    onlineGame.declinesDraw({id, lichess, lichessRequests, token})),
  saysInGame: line => access.sends<void, GameActionFailure>(({token}) =>
    onlineGame.say({...line, lichess, lichessRequests, token})),
  listsGames: leaving => access.reads<GameList, GameListFailure>(({token, name}) =>
    lichessGames.list({leaving, lichess, lichessRequests, token, name}))
});
