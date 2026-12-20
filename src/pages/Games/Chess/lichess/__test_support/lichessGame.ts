import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {server} from '@__test_support/server';
import {Clock, TimeLeft} from '../../clock';

type Line = Record<string, unknown>;

type Stream = {
  readonly isLive: () => boolean;
  readonly sends: (line: Line) => void;
  readonly staysOpen: () => void;
  readonly closes: () => void;
  readonly breaks: () => void;
};

const computer = {aiLevel: 3};
const person = {id: 'iris_mori', name: 'iris_mori', title: null, rating: 1498};
// Lichess sends no id and no name for a player without an account
const someoneWithoutAnAccount = {rating: 1500};
const player = {id: 'ryan_d', name: 'Ryan_D', title: null, rating: 1500};

const state = (moves: string, status = 'started', winner?: 'white' | 'black'): Line => ({
  type: 'gameState', moves, status, winner, wtime: 2147483647, btime: 2147483647, winc: 0, binc: 0
});

// Lichess leaves the field out when that side offers no draw
const offering = (side: 'white' | 'black'): Line => side === 'white' ? {wdraw: true} : {bdraw: true};

const offersADraw = (moves: string, side: 'white' | 'black', status = 'started'): Line =>
  ({...state(moves, status), ...offering(side)});

const sideNamed = {white: 'White', black: 'Black'};

// Lichess says a draw was declined only in the game's chat, always in English
const declinesTheDraw = (side: 'white' | 'black'): Line =>
  ({type: 'chatLine', room: 'player', username: 'lichess', text: `${sideNamed[side]} declines draw`});

type Told = {
  readonly side?: 'white' | 'black';
  readonly opponent?: Line;
  readonly status?: string;
  readonly winner?: 'white' | 'black';
  readonly timed?: Clock;
  readonly timeLeft?: TimeLeft;
  readonly drawOfferedBy?: 'white' | 'black';
};

const millisecondsIn = {seconds: 1000, minutes: 60_000, hours: 3_600_000};

const clockSent = (clock: Clock): Line => unions.caseOf(clock, 'type', {
  wholeGame: ({amount, unit, secondsAdded}): Line => ({
    clock: {initial: amount * millisecondsIn[unit], increment: secondsAdded * millisecondsIn.seconds}
  }),
  eachMove: ({days}): Line => ({daysPerTurn: days})
});

const timesSent = ({white, black}: TimeLeft): Line => ({wtime: white, btime: black});

const full = (
  moves: string,
  {side = 'white', opponent = computer, status = 'started', winner, timed, timeLeft, drawOfferedBy}: Told = {}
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

const streamsAt = (lichess: string) => {
  const opened: Stream[] = [];
  const tokens: (string | null)[] = [];
  const encoder = new TextEncoder();
  server.use(http.get(`${lichess}/api/board/game/stream/:id`, ({request}) => {
    tokens.push(request.headers.get('authorization'));
    return new HttpResponse(new ReadableStream<Uint8Array>({
      start: body => {
        const breaks = (): void => body.error(new Error('the line went dead'));
        // a browser breaks the body off when its request is aborted, and msw does not
        request.signal.addEventListener('abort', breaks);
        opened.push({
          isLive: () => not(request.signal.aborted),
          sends: line => body.enqueue(encoder.encode(`${JSON.stringify(line)}\n`)),
          staysOpen: () => body.enqueue(encoder.encode('\n')),
          closes: () => body.close(),
          breaks
        });
      }
    }));
  }));
  return {
    tokens,
    timesOpened: (): number => opened.length,
    live: (): Promise<Stream> => waitFor(() => {
      const live = opened.filter(({isLive}) => isLive());
      expect(live).not.toHaveLength(0);
      return live[live.length - 1];
    }),
    opens: async (time: number): Promise<Stream> => {
      await vi.waitFor(() => expect(opened.length).toBeGreaterThanOrEqual(time));
      return opened[time - 1];
    }
  };
};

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

const holdsItsAnswers = (address: string, named: string) => {
  const sent: string[] = [];
  const answers: ((answer: Response) => void)[] = [];
  server.use(http.post(address, ({params}) => {
    sent.push(String(params[named]));
    return new Promise<Response>(resolve => answers.push(resolve));
  }));
  const answered = async (answer: Response): Promise<void> => {
    await waitFor(() => expect(answers).not.toHaveLength(0));
    answers.splice(0).forEach(hear => hear(answer));
  };
  return {
    sent,
    sentInAll: (count: number): Promise<readonly string[]> => waitFor(() => {
      expect(sent).toHaveLength(count);
      return sent;
    }),
    takes: (): Promise<void> => answered(HttpResponse.json({ok: true})),
    refuses: (status = 400): Promise<void> => answered(HttpResponse.json({error: 'no'}, {status})),
    goesSilent: (): Promise<void> => answered(HttpResponse.error())
  };
};

const movesAt = (lichess: string) => holdsItsAnswers(`${lichess}/api/board/game/:id/move/:move`, 'move');

const resignationsAt = (lichess: string) => holdsItsAnswers(`${lichess}/api/board/game/:id/resign`, 'id');

const drawAnswersAt = (lichess: string) => holdsItsAnswers(`${lichess}/api/board/game/:id/draw/:answer`, 'answer');

export const lichessGame = {
  person, someoneWithoutAnAccount, movesAt, resignationsAt, drawAnswersAt, state, offersADraw, declinesTheDraw,
  timesSent, full, streamsAt, answersWith, refuses
};
