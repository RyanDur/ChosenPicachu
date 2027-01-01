import {http, HttpResponse} from 'msw';
import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {server} from '@__test_support/server';
import {Clock, TimeLeft} from '@components/chess/clock';
import {heldAnswers} from './heldAnswers';
import {lichessStreams} from './lichessStreams';

type Line = Record<string, unknown>;

const computer = {aiLevel: 3};
const person = {id: 'iris_mori', name: 'iris_mori', title: null, rating: 1498};
// Lichess sends no id and no name for a player without an account
const anonymousOpponent = {rating: 1500};
const player = {id: 'ryan_d', name: 'Ryan_D', title: null, rating: 1500};

const state = (moves: string, status = 'started', winner?: 'white' | 'black'): Line => ({
  type: 'gameState', moves, status, winner, wtime: 2147483647, btime: 2147483647, winc: 0, binc: 0
});

// Lichess leaves the field out when that side offers no draw, and clears it as a game ends (finishUnsets in
// GameRepo.scala, lichess-org/lila), so the line that ends a game never holds an offer
const offering = (side: 'white' | 'black'): Line => side === 'white' ? {wdraw: true} : {bdraw: true};

const offersDraw = (moves: string, side: 'white' | 'black'): Line => ({...state(moves), ...offering(side)});

const sideNamed = {white: 'White', black: 'Black'};

// Lichess says a draw was declined only in the game's chat, always in English
const declinesDraw = (side: 'white' | 'black'): Line =>
  ({type: 'chatLine', room: 'player', username: 'lichess', text: `${sideNamed[side]} declines draw`});

export type GameFields = {
  readonly side?: 'white' | 'black';
  readonly opponent?: Line;
  readonly status?: string;
  readonly winner?: 'white' | 'black';
  readonly timed?: Clock;
  readonly timeLeft?: TimeLeft;
  readonly drawOfferedBy?: 'white' | 'black';
};

const millisecondsIn = {seconds: 1000, minutes: 60_000, hours: 3_600_000};

const clockSent = (clock: Clock): Line => unions.caseOf(clock, {
  wholeGame: ({amount, unit, secondsAdded}): Line => ({
    clock: {initial: amount * millisecondsIn[unit], increment: secondsAdded * millisecondsIn.seconds}
  }),
  eachMove: ({days}): Line => ({daysPerTurn: days})
});

const timesSent = ({white, black}: TimeLeft): Line => ({wtime: white, btime: black});

const full = (
  moves: string,
  {side = 'white', opponent = computer, status = 'started', winner, timed, timeLeft, drawOfferedBy}: GameFields = {}
): Line => ({
  ...maybe(timed).map(clockSent).orElse({}),
  type: 'gameFull', id: 'Xe0KZgVJ', variant: {key: 'standard', name: 'Standard'}, initialFen: 'startpos',
  state: {
    ...state(moves, status, winner),
    ...maybe(timeLeft).map(timesSent).orElse({}),
    ...maybe(drawOfferedBy).map(offering).orElse({})
  },
  white: side === 'white' ? player : opponent,
  black: side === 'white' ? opponent : player
});

const streamsAt = (lichess: string) => lichessStreams.openedAt(`${lichess}/api/board/game/stream/:id`);

const answersWith = (lichess: string, status: number): string[] => {
  const asked: string[] = [];
  server.use(http.get(`${lichess}/api/board/game/stream/:id`, ({params}) => {
    asked.push(String(params.id));
    return HttpResponse.json({error: 'no'}, {status});
  }));
  return asked;
};

const refuses = (lichess: string, token: string): void =>
  server.use(http.get(`${lichess}/api/board/game/stream/:id`, ({request}) =>
    request.headers.get('authorization') === `Bearer ${token}`
      ? HttpResponse.json({error: 'no such token'}, {status: 401})
      : undefined));

const movesAt = (lichess: string) => heldAnswers.at(`${lichess}/api/board/game/:id/move/:move`, 'move');

const resignationsAt = (lichess: string) => heldAnswers.at(`${lichess}/api/board/game/:id/resign`, 'id');

const drawAnswersAt = (lichess: string) => heldAnswers.at(`${lichess}/api/board/game/:id/draw/:answer`, 'answer');

const linesAt = (lichess: string) => heldAnswers.toFormsAt(`${lichess}/api/board/game/:id/chat`, 'text');

export const lichessGame = {
  person, anonymousOpponent, movesAt, resignationsAt, drawAnswersAt, linesAt, state, offersDraw, declinesDraw,
  timesSent, full, streamsAt, answersWith, refuses
};
