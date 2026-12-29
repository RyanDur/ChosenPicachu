import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {Side} from '@components/chess';

type Written = Record<string, unknown>;

type Going = {
  readonly id?: string;
  readonly level?: number;
  readonly side?: Side;
  readonly fen?: string;
  readonly speed?: string;
  readonly secondsLeft?: number;
};

type Finished = Pick<Going, 'id' | 'level' | 'side'> & {
  readonly status?: string;
  readonly winner?: Side;
  readonly lastMoveAt?: number;
  readonly lastFen?: string;
  readonly moves?: string;
  readonly timed?: Written;
};

type Lists = {readonly going?: readonly Written[]; readonly finished?: readonly Written[]};

type Held = {readonly sent: readonly Sent[]; readonly lets: {readonly answer: () => void}};

type Sent = {
  readonly path: string;
  readonly authorization: string | null;
  readonly asked: Record<string, string>;
};

const afterOneMove = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

// the whole `fen` Lichess sends a blindfold player for a game still going
const hiddenBoard = '8/8/8/8/8/8/8/8';

const player = {user: {name: 'Ryan_D', id: 'ryan_d'}, rating: 1500};

const going = ({
  id = 'Qw8FX7qv', level = 3, side = 'white', fen = afterOneMove, speed = 'correspondence', secondsLeft
}: Going = {}): Written => ({
  gameId: id, fullId: `${id}eVKJ`, color: side, fen, hasMoved: true, isMyTurn: side === 'black', lastMove: 'e2e4',
  opponent: {ai: level, id: null, username: `Stockfish level ${level}`},
  perf: speed, rated: false, rating: 1500, source: 'ai', speed, secondsLeft,
  status: {id: 20, name: 'started'}, variant: {key: 'standard', name: 'Standard'}
});

const goingAgainstAPerson = (asked: Going = {}): Written => ({
  ...going({id: 'aPerson1', ...asked}),
  source: 'friend', opponent: {id: 'iris_mori', username: 'iris_mori', rating: 1498}
});

const goingAgainstATitledPerson = (): Written =>
  ({...goingAgainstAPerson(), opponent: {id: 'iris_mori', username: 'WGM iris_mori', rating: 2298}});

// Lichess sends a name for a player without an account, and no id
const goingAgainstSomeoneWithoutAnAccount = (): Written =>
  ({...goingAgainstAPerson(), opponent: {id: null, username: 'Anon.'}});

const finished = ({
  id = 'iet0Heir', level = 3, side = 'white', status = 'mate', winner = side, lastMoveAt = 1,
  lastFen = afterOneMove, moves = 'e4', timed
}: Finished = {}): Written => ({
  ...timed,
  id, rated: false, variant: 'standard', speed: 'correspondence', perf: 'correspondence', createdAt: 1, lastMoveAt,
  status, source: 'ai', winner, moves, lastFen, lastMove: 'e2e4',
  players: side === 'white' ? {white: player, black: {aiLevel: level}} : {white: {aiLevel: level}, black: player}
});

const finishedAgainstAPerson = (source = 'friend'): Written => ({
  ...finished({id: 'aPerson2'}),
  source,
  players: {white: player, black: {user: {name: 'iris_mori', id: 'iris_mori'}, rating: 1498}}
});

const answerAt = (
  lichess: string, {going: stillGoing = [], finished: over = []}: Lists, allowed: Promise<void>
): Sent[] => {
  const sent: Sent[] = [];
  const hears = (request: Request): void => {
    const {pathname, searchParams} = new URL(request.url);
    sent.push({
      path: pathname,
      authorization: request.headers.get('authorization'),
      asked: Object.fromEntries(searchParams)
    });
  };
  server.use(
    http.get(`${lichess}/api/account/playing`, async ({request}) => {
      hears(request);
      await allowed;
      return HttpResponse.json({nbMyTurn: 0, nowPlaying: stillGoing});
    }),
    http.get(`${lichess}/api/games/user/:name`, ({request}) => {
      hears(request);
      return request.headers.get('accept') === 'application/x-ndjson'
        ? new HttpResponse(over.map(line => `${JSON.stringify(line)}\n`).join(''))
        : new HttpResponse('[Event "Casual game"]\n');
    })
  );
  return sent;
};

const areAt = (lichess: string, lists: Lists): Sent[] => answerAt(lichess, lists, Promise.resolve());

const areHeldAt = (lichess: string, lists: Lists): Held => {
  const heard: (() => void)[] = [];
  const allowed = new Promise<void>(resolve => heard.push(resolve));
  return {sent: answerAt(lichess, lists, allowed), lets: {answer: () => heard.forEach(hear => hear())}};
};

const areRefusedAt = (lichess: string, status: number): void =>
  server.use(http.get(`${lichess}/api/account/playing`, () => new HttpResponse(null, {status})));

const finishedAreRefusedAt = (lichess: string, status: number): void =>
  server.use(http.get(`${lichess}/api/games/user/:name`, () => new HttpResponse(null, {status})));

export const listedGames = {
  areAt, areHeldAt, areRefusedAt, finishedAreRefusedAt, hiddenBoard,
  going, goingAgainstAPerson, goingAgainstATitledPerson, goingAgainstSomeoneWithoutAnAccount,
  finished, finishedAgainstAPerson
};
