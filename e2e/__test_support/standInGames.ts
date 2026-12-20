import {createServer, ServerResponse} from 'node:http';
import type {BrowserContext, Page} from '@playwright/test';

type Side = 'white' | 'black';

type Opponent = 'computer' | 'person';

type Opened = {readonly side?: Side; readonly id?: string; readonly opponent?: Opponent};

const firstGame = 'Xe0KZgVJ';

const player = {id: 'ryan_d', name: 'Ryan_D'};

const computer = {aiLevel: 3};

const person = {id: 'iris_mori', name: 'iris_mori'};

const seatOf = {computer, person};

// the list of games names the one across the board in its own way, with a null id for the computer
const listed = {
  computer: {source: 'ai', opponent: {id: null, username: 'Stockfish level 3', ai: computer.aiLevel}},
  person: {source: 'friend', opponent: {id: person.id, username: person.name}}
};

// WebKit checks the address a route sends a request on to as another site's, and Lichess lets any site in
const letsAnySiteIn = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization'};

const lineFor = (line: object): string => `${JSON.stringify(line)}\n`;

// a route can only answer in one piece, and Lichess keeps a game's answer open and adds a line to it for each position
const streamed = async (id: string, opponent: Opponent) => {
  const played: string[] = [];
  const said: {user: string; text: string}[] = [];
  const followers = new Set<ServerResponse>();
  const endings: {status: string; winner?: Side}[] = [];
  const offers: (Side | undefined)[] = [];
  // Lichess leaves a side's field out when it offers no draw
  const offered = () => {
    const by = offers.at(-1);
    return {...by === 'white' && {wdraw: true}, ...by === 'black' && {bdraw: true}};
  };
  const state = () =>
    ({type: 'gameState', moves: played.join(' '), status: 'started', ...offered(), ...endings.at(-1)});
  const sides: Side[] = [];
  const seats = () => sides.includes('black')
    ? {white: seatOf[opponent], black: player} : {white: player, black: seatOf[opponent]};
  const server = createServer((request, response) => {
    if (request.method === 'OPTIONS') {
      response.writeHead(204, letsAnySiteIn).end();
      return;
    }
    followers.add(response);
    response.on('close', () => followers.delete(response));
    response.writeHead(200, {'content-type': 'application/x-ndjson', ...letsAnySiteIn});
    response.write(lineFor({
      type: 'gameFull', id, variant: {key: 'standard', name: 'Standard'}, initialFen: 'startpos', ...seats(), state: state()
    }));
  });
  await new Promise<void>(listening => server.listen(0, '127.0.0.1', listening));
  const bound = server.address();
  return {
    address: typeof bound === 'object' && bound ? `http://127.0.0.1:${bound.port}/` : '',
    takes: (side: Side): void => void sides.push(side),
    plays: (move: string): void => {
      played.push(move);
      followers.forEach(follower => follower.write(lineFor(state())));
    },
    offersADraw: (side: Side): void => {
      offers.push(side);
      followers.forEach(follower => follower.write(lineFor(state())));
    },
    // Lichess tells a declined draw only in the game's chat, in English
    declinesTheDraw: (side: Side): void => {
      offers.push(undefined);
      const text = `${side === 'white' ? 'White' : 'Black'} declines draw`;
      followers.forEach(follower =>
        follower.write(lineFor({type: 'chatLine', room: 'player', username: 'lichess', text})));
    },
    says: (text: string): void => {
      said.push({user: person.id, text});
      followers.forEach(follower =>
        follower.write(lineFor({type: 'chatLine', room: 'player', username: person.name, text})));
    },
    chat: () => said,
    ends: (status: string, winner?: Side): void => {
      endings.push({status, winner});
      followers.forEach(follower => follower.end(lineFor(state())));
    },
    closes: (): void => {
      server.closeAllConnections();
      server.close();
    }
  };
};

const afterOneMove = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const listsOneGoing = async (context: BrowserContext, against: Opponent = 'computer'): Promise<void> => {
  await context.route('**/lichess/api/account/playing?*', route => route.fulfill({json: {nowPlaying: [{
    gameId: firstGame, color: 'white', fen: afterOneMove, speed: 'correspondence', variant: {key: 'standard'},
    ...listed[against]
  }]}}));
};

const listsOneFinished = async (context: BrowserContext): Promise<void> => {
  await context.route('**/lichess/api/games/user/*', route => route.fulfill({
    contentType: 'application/x-ndjson',
    body: lineFor({
      id: firstGame, source: 'ai', variant: 'standard', status: 'resign', winner: 'black', lastMoveAt: 1,
      moves: 'e4', lastFen: afterOneMove,
      players: {white: {user: player}, black: computer}
    })
  }));
};

const askedFrom = (page: Page): readonly string[] => {
  const asked: string[] = [];
  page.on('request', request => {
    if (request.url().includes('/lichess/api/account/playing')) asked.push(request.url());
  });
  return asked;
};

export const standInGames = {
  askedFrom,
  listsOneGoing,
  listsOneFinished,
  address: `games/?games-board=${firstGame}#chess-game`,
  opensFor: async (context: BrowserContext, {side = 'white', id = firstGame, opponent = 'computer'}: Opened = {}) => {
    const game = await streamed(id, opponent);
    game.takes(side);
    context.on('close', () => game.closes());
    // `player` in Lichess's answer is whose turn it is, never which side the player has
    await context.route('**/lichess/api/challenge/ai', route =>
      route.fulfill({status: 201, json: {id, player: 'white'}}));
    await context.route(`**/lichess/api/board/game/stream/${id}`, route => route.continue({url: game.address}));
    const theirs = side === 'white' ? 'black' : 'white';
    await context.route(`**/lichess/api/board/game/${id}/chat`, route => route.fulfill({json: game.chat()}));
    const playersMoves = `**/lichess/api/board/game/${id}/move/*`;
    return {
      plays: game.plays,
      says: game.says,
      answersAMoveWith: (reply: string) => context.route(playersMoves, async route => {
        await route.fulfill({json: {ok: true}});
        game.plays(route.request().url().split('/').pop() ?? '');
        game.plays(reply);
      }),
      answersAMoveWithMate: (mate: string) => context.route(playersMoves, async route => {
        await route.fulfill({json: {ok: true}});
        game.plays(route.request().url().split('/').pop() ?? '');
        game.plays(mate);
        game.ends('mate', theirs);
      }),
      takesAResignation: () => context.route(`**/lichess/api/board/game/${id}/resign`, async route => {
        await route.fulfill({json: {ok: true}});
        game.ends('resign', theirs);
      }),
      offersADraw: () => game.offersADraw(theirs),
      declinesTheDraw: () => game.declinesTheDraw(theirs),
      takesADrawOffer: () => context.route(`**/lichess/api/board/game/${id}/draw/yes`, async route => {
        await route.fulfill({json: {ok: true}});
        game.offersADraw(side);
      }),
      agreesTheDraw: () => context.route(`**/lichess/api/board/game/${id}/draw/yes`, async route => {
        await route.fulfill({json: {ok: true}});
        game.ends('draw');
      }),
      turnsMovesAway: () => context.route(playersMoves, route =>
        route.fulfill({status: 400, json: {error: 'Not your turn, or game already over'}}))
    };
  }
};
