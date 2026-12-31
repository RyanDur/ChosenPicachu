import {has, maybe, Maybe, Result} from '@ryandur/sand';
import {maybes} from '@components/maybes';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {bodyLines, http, HTTPError, jsonText} from '@transport';
import {fen, Position} from '@components/chess';
import {ToldEnding} from '@components/chess/rules';
import {tokenHeader} from '../tokenHeader';
import {lichessClock} from '../clocks';
import {Opponent, pairing} from '../pairing';
import {waitLengths} from '../requestQueue';
import {reportedEnding} from '../reportedEnding';
import {GameListRequest, LichessGame, listedGame} from './listedGame';

export type FinishedGame = LichessGame & {readonly ending: ToldEnding; readonly lastPlayed: number};

const finishedSeat = schema.object({optional: {
  aiLevel: schema.number,
  user: schema.object({required: {id: schema.string, name: schema.string}})
}}).andThen(({aiLevel, user}) => ({aiLevel, ...user}));

const over = schema.object({
  required: {
    id: schema.string,
    variant: listedGame.standardChess,
    status: schema.string,
    lastMoveAt: schema.number,
    lastFen: schema.string,
    moves: schema.string,
    source: schema.nullable(schema.string),
    players: schema.object({required: {white: finishedSeat, black: finishedSeat}})
  },
  optional: {winner: listedGame.side, ...lichessClock.finished}
});

// Lichess numbers the move in every `lastFen` as the first, so the moves themselves are counted
const endedAt = (lastFen: string, moves: string): Maybe<Position> => fen.readFrom(lastFen)
  .map((position): Position => ({...position, movesPlayed: moves.split(' ').filter(move => has(move)).length}));

const staysListed = (opponent: Opponent, source: string | null): boolean => unions.caseOf(opponent, {
  computer: (): boolean => true,
  person: (): boolean => source === 'friend'
});

const finishedIn = (line: string, player: string): Maybe<FinishedGame> =>
  jsonText.readBy(over)(line).mBind(({
    id, players, source, status, winner, lastMoveAt: lastPlayed, lastFen, moves, ...timed
  }) =>
    pairing.sittingIn(players, player)
      .mBind(playing => maybe(staysListed(playing.opponent, source) ? playing : undefined))
      .and(endedAt(lastFen, moves)).mBind(([playing, position]) =>
        maybe(reportedEnding.from({status, winner, toMove: position.turn}))
          .map((ending): FinishedGame => ({
            id, ...playing, clock: lichessClock.ofFinishedGame(timed).orElse(undefined), position, ending, lastPlayed
          }))));

const finishedOnes = new URLSearchParams({
  max: listedGame.mostAskedFor,
  // Lichess sends only the newest games asked for, and rated ones would crowd out the casual ones
  rated: 'false',
  perfType: 'ultraBullet,bullet,blitz,rapid,classical,correspondence',
  lastFen: 'true',
  moves: 'true',
  tags: 'false'
}).toString();

const list = (
  {lichessRequests, timeouts, lichess, token, name, leaving}: GameListRequest
): Result.Async<readonly FinishedGame[], HTTPError> => {
  const taken = store<readonly string[], string>({slice: {initial: [], reduce: (before, line) => [...before, line]}});
  return lichessRequests.ask(() => http.body(`${lichess}/api/games/user/${name}?${finishedOnes}`, {
    headers: {...tokenHeader.with(token), accept: 'application/x-ndjson'},
    signal: timeouts.signalAfter(waitLengths.answerMilliseconds, leaving)
  }).mBind(bodyLines.each(taken.dispatch)))
    .map(() => maybes.valuesIn(taken.state.map(line => finishedIn(line, name))));
};

export const finishedGames = {list};
