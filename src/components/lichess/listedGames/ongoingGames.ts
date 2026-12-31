import {maybe, Maybe, Result} from '@ryandur/sand';
import {maybes} from '@components/maybes';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {PlayersTimeLeft} from '@components/chess/clock';
import {fen} from '@components/chess';
import {tokenHeader} from '../tokenHeader';
import {Opponent, pairing} from '../pairing';
import {waitLengths} from '../requestQueue';
import {GameListRequest, LichessGame, listedGame} from './listedGame';

export type OngoingGame = LichessGame & {readonly playersTimeLeft?: PlayersTimeLeft};

export type OngoingGames = {readonly going: readonly OngoingGame[]; readonly hidden: readonly string[]};

const playingNow = schema.object({required: {nowPlaying: schema.array(schema.unknown)}});

const goingNow = schema.object({
  required: {
    gameId: schema.string,
    color: listedGame.side,
    fen: schema.string,
    speed: schema.string,
    variant: schema.object({required: {key: listedGame.standardChess}}),
    opponent: schema.object({
      required: {id: schema.nullable(schema.string), username: schema.string}, optional: {ai: schema.number}
    })
  },
  optional: {secondsLeft: schema.number}
});

const timeLeftAt = (speed: string, secondsLeft?: number): PlayersTimeLeft | undefined => maybe(secondsLeft)
  .map((seconds): PlayersTimeLeft => ({per: speed === 'correspondence' ? 'move' : 'game', seconds})).orElse(undefined);

type WrittenOpponent = {readonly id: string | null; readonly username: string; readonly ai?: number};

// Lichess writes a person's title before their name in this list, and only here
const opponentFrom = ({id, username, ai}: WrittenOpponent): Opponent =>
  pairing.opponentIn({aiLevel: ai, id: maybe(id).orElse(''), name: username.slice(username.lastIndexOf(' ') + 1)});

const goingIn = (written: unknown): Maybe<OngoingGame> =>
  maybe(goingNow.decode(written))
    .mBind(({gameId: id, color, opponent, fen: stands, speed, secondsLeft}) =>
      fen.readFrom(stands).map((position): OngoingGame => ({
        id, side: color, opponent: opponentFrom(opponent), position,
        playersTimeLeft: timeLeftAt(speed, secondsLeft)
      })));

// Lichess sends a blindfold player this empty board, with no side to move, in place of where the game stands
const hiddenBoard = '8/8/8/8/8/8/8/8';

const hiddenIn = (written: unknown): Maybe<string> => maybe(goingNow.decode(written))
  .mBind(({gameId, fen: stands}) => maybe(stands === hiddenBoard ? gameId : undefined));

const list = (
  {lichessRequests, timeouts, lichess, token, leaving}: GameListRequest
): Result.Async<OngoingGames, HTTPError> =>
  lichessRequests.ask(() => http.get<unknown>(
    `${lichess}/api/account/playing?nb=${listedGame.mostAskedFor}`,
    {headers: tokenHeader.with(token), signal: timeouts.signalAfter(waitLengths.answerMilliseconds, leaving)}
  ))
    .mBind(decoded.by(playingNow))
    .map(({nowPlaying}): OngoingGames =>
      ({going: maybes.valuesIn(nowPlaying.map(goingIn)), hidden: maybes.valuesIn(nowPlaying.map(hiddenIn))}));

export const ongoingGames = {list};
