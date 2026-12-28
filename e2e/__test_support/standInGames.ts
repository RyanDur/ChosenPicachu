import type {BrowserContext, Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {openLines} from './openLines';

type Side = 'white' | 'black';

type Opponent = 'computer' | 'person' | 'longNamed';

type Opened = {readonly side?: Side; readonly id?: string; readonly opponent?: Opponent; readonly minutes?: number};

const firstGame = 'Xe0KZgVJ';

const player = {id: 'ryan_d', name: 'Ryan_D'};

const computer = {aiLevel: 3};

const person = {id: 'iris_mori', name: 'iris_mori'};

// the longest name on Lichess (historicalRegex, userId.scala:63, lichess-org/lila)
const longNamed = {id: 'a_name_of_thirty_characters_on', name: 'a_name_of_thirty_characters_on'};

const seatOf = {computer, person, longNamed};

// the list of games names the one across the board in its own way, with a null id for the computer
const listed = {
  computer: {source: 'ai', opponent: {id: null, username: 'Stockfish level 3', ai: computer.aiLevel}},
  person: {source: 'friend', opponent: {id: person.id, username: person.name}},
  longNamed: {source: 'friend', opponent: {id: longNamed.id, username: longNamed.name}}
};

const streamed = async (context: BrowserContext, id: string, opponent: Opponent, minutes?: number) => {
  const wholeGame = maybe(minutes).map(each => each * 60_000);
  const timeLeft = wholeGame.map(each => ({wtime: each, btime: each, winc: 0, binc: 0})).orElse({});
  const clock = wholeGame.map(initial => ({clock: {initial, increment: 0}})).orElse({});
  const played: string[] = [];
  const said: {user: string; text: string}[] = [];
  const endings: {status: string; winner?: Side}[] = [];
  const offers: (Side | undefined)[] = [];
  // Lichess leaves a side's field out when it offers no draw
  const offered = () => {
    const by = offers.at(-1);
    return {...by === 'white' && {wdraw: true}, ...by === 'black' && {bdraw: true}};
  };
  const state = () =>
    ({type: 'gameState', moves: played.join(' '), status: 'started', ...timeLeft, ...offered(), ...endings.at(-1)});
  const sides: Side[] = [];
  const seats = () => sides.includes('black')
    ? {white: seatOf[opponent], black: player} : {white: player, black: seatOf[opponent]};
  const lines = await openLines.servedAt(context, `**/lichess/api/board/game/stream/${id}`, () => ({
    type: 'gameFull', id, variant: {key: 'standard', name: 'Standard'}, initialFen: 'startpos',
    ...clock, ...seats(), state: state()
  }));
  const hears = (by: {readonly id: string; readonly name: string}, text: string): void => {
    said.push({user: by.id, text});
    lines.adds({type: 'chatLine', room: 'player', username: by.name, text});
  };
  return {
    takes: (side: Side): void => void sides.push(side),
    plays: (move: string): void => {
      played.push(move);
      lines.adds(state());
    },
    offersADraw: (side: Side): void => {
      offers.push(side);
      lines.adds(state());
    },
    // Lichess tells a declined draw only in the game's chat, in English
    declinesTheDraw: (side: Side): void => {
      offers.push(undefined);
      const text = `${side === 'white' ? 'White' : 'Black'} declines draw`;
      lines.adds({type: 'chatLine', room: 'player', username: 'lichess', text});
    },
    says: (text: string): void => hears(person, text),
    hearsThePlayer: (text: string): void => hears(player, text),
    chat: () => said,
    ends: (status: string, winner?: Side): void => {
      endings.push({status, winner});
      lines.endsWith(state());
    }
  };
};

const afterOneMove = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const listsOneGoing = async (context: BrowserContext, against: Opponent = 'computer', minutes?: number): Promise<void> => {
  const pace = maybe(minutes).map(each => ({speed: 'rapid', secondsLeft: each * 60})).orElse({speed: 'correspondence'});
  await context.route('**/lichess/api/account/playing?*', route => route.fulfill({json: {nowPlaying: [{
    gameId: firstGame, color: 'white', fen: afterOneMove, variant: {key: 'standard'},
    ...pace, ...listed[against]
  }]}}));
};

const listsOneFinished = async (context: BrowserContext): Promise<void> => {
  await context.route('**/lichess/api/games/user/*', route => route.fulfill({
    contentType: 'application/x-ndjson',
    body: openLines.lineFor({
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

// the lines Lichess's keepAliveStream sends, the challenge first, all at once since a route answers in one piece
const acceptsAChallenge = async (context: BrowserContext): Promise<void> => {
  await context.route(`**/lichess/api/challenge/${person.name}`, route => route.fulfill({
    contentType: 'application/x-ndjson',
    body: openLines.lineFor({id: firstGame, status: 'created', rated: false, color: 'white', finalColor: 'white'}) +
      openLines.lineFor({done: 'accepted'})
  }));
};

export const standInGames = {
  askedFrom,
  acceptsAChallenge,
  listsOneGoing,
  listsOneFinished,
  address: `games/?games-board=${firstGame}#chess-game`,
  opensFor: async (context: BrowserContext, {side = 'white', id = firstGame, opponent = 'computer', minutes}: Opened = {}) => {
    const game = await streamed(context, id, opponent, minutes);
    game.takes(side);
    // `player` in Lichess's answer is whose turn it is, never which side the player has
    await context.route('**/lichess/api/challenge/ai', route =>
      route.fulfill({status: 201, json: {id, player: 'white'}}));
    const theirs = side === 'white' ? 'black' : 'white';
    const chatsAddress = `**/lichess/api/board/game/${id}/chat`;
    await context.route(chatsAddress, async route => {
      if (route.request().method() !== 'POST') return route.fulfill({json: game.chat()});
      await route.fulfill({json: {ok: true}});
      return game.hearsThePlayer(new URLSearchParams(route.request().postData() ?? '').get('text') ?? '');
    });
    const playersMoves = `**/lichess/api/board/game/${id}/move/*`;
    return {
      plays: game.plays,
      says: game.says,
      holdsTheChat: async () => {
        const letIn = Promise.withResolvers<void>();
        await context.route(chatsAddress, async route => {
          await letIn.promise;
          return route.fallback();
        });
        return letIn.resolve;
      },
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
      theirResignation: () => game.ends('resign', side),
      offersADraw: () => game.offersADraw(theirs),
      declinesTheDraw: () => game.declinesTheDraw(theirs),
      takesADrawOffer: () => context.route(`**/lichess/api/board/game/${id}/draw/yes`, async route => {
        await route.fulfill({json: {ok: true}});
        game.offersADraw(side);
      }),
      takesADecline: () => context.route(`**/lichess/api/board/game/${id}/draw/no`, async route => {
        await route.fulfill({json: {ok: true}});
        game.declinesTheDraw(side);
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
