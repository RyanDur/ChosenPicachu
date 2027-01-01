import type {BrowserContext, Page} from '@playwright/test';
import {maybe, not} from '@ryandur/sand';
import {lineStreams} from './lineStreams';

type Side = 'white' | 'black';

type Opponent = 'computer' | 'person' | 'longNamed';

type OpenedGame = {readonly side?: Side; readonly opponent?: Opponent; readonly minutes?: number};

const firstGame = 'Xe0KZgVJ';

const player = {id: 'ryan_d', name: 'Ryan_D'};

const computer = {aiLevel: 3};

const person = {id: 'iris_mori', name: 'iris_mori'};

// the longest name on Lichess (historicalRegex, userId.scala:63, lichess-org/lila)
const longNamed = {id: 'a_name_of_thirty_characters_on', name: 'a_name_of_thirty_characters_on'};

const seatOf = {computer, person, longNamed};

// the list of games names the one across the board in its own way
const listed = {
  person: {source: 'friend', opponent: {id: person.id, username: person.name}},
  longNamed: {source: 'friend', opponent: {id: longNamed.id, username: longNamed.name}}
};

// Lichess sends these times for a game with no clock (BotJsonView.scala:65-69, lichess-org/lila)
const untimed = {wtime: 2147483647, btime: 2147483647, winc: 0, binc: 0};

const streamed = async (context: BrowserContext, id: string, opponent: Opponent, minutes?: number) => {
  const wholeGame = maybe(minutes).map(each => each * 60_000);
  const timeLeft = wholeGame.map(each => ({wtime: each, btime: each, winc: 0, binc: 0})).orElse(untimed);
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
  const lines = await lineStreams.servedAt(context, `**/lichess/api/board/game/stream/${id}`, () => ({
    type: 'gameFull', id, variant: {key: 'standard', name: 'Standard'}, initialFen: 'startpos',
    ...clock, ...seats(), state: state()
  }));
  const hears = (by: {readonly id: string; readonly name: string}, text: string): void => {
    said.push({user: by.id, text});
    lines.adds({type: 'chatLine', room: 'player', username: by.name, text});
  };
  return {
    takes: (side: Side): void => void sides.push(side),
    movesPlayed: (): readonly string[] => [...played],
    plays: (move: string): void => {
      played.push(move);
      lines.adds(state());
    },
    offersDraw: (side: Side): void => {
      offers.push(side);
      lines.adds(state());
    },
    // Lichess tells a declined draw only in the game's chat, in English
    declinesDraw: (side: Side): void => {
      offers.push(undefined);
      const text = `${side === 'white' ? 'White' : 'Black'} declines draw`;
      lines.adds({type: 'chatLine', room: 'player', username: 'lichess', text});
    },
    says: (text: string): void => hears(person, text),
    hearsPlayer: (text: string): void => hears(player, text),
    chat: () => said,
    // Lichess clears an offer as the game ends (finishUnsets in GameRepo.scala, lichess-org/lila)
    ends: (status: string, winner?: Side): void => {
      offers.push(undefined);
      endings.push({status, winner});
      lines.endsWith(state());
    }
  };
};

const positions = {
  oneMove: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
  twoMoves: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
};

type ListedGame = {readonly minutes?: number; readonly position?: keyof typeof positions};

const listsOneGoing = async (
  context: BrowserContext, against: keyof typeof listed, {minutes, position = 'oneMove'}: ListedGame = {}
): Promise<void> => {
  const pace = maybe(minutes).map(each => ({speed: 'rapid', secondsLeft: each * 60})).orElse({speed: 'correspondence'});
  await context.route('**/lichess/api/account/playing?*', route => route.fulfill({json: {nowPlaying: [{
    gameId: firstGame, color: 'white', fen: positions[position], variant: {key: 'standard'},
    ...pace, ...listed[against]
  }]}}));
};

const listsNoneGoing = (context: BrowserContext): Promise<unknown> =>
  context.route('**/lichess/api/account/playing?*', route => route.fulfill({json: {nowPlaying: []}}));

const finishedGames = '/lichess/api/games/user/';

// Lichess answers for the games with one friend at the same address, which names them in `vs`
const isAboutOneFriend = (address: string): boolean => new URL(address).searchParams.has('vs');

const listsOneResigned = async (context: BrowserContext): Promise<void> => {
  await listsNoneGoing(context);
  await context.route(`**${finishedGames}*`, route => isAboutOneFriend(route.request().url())
    ? route.fallback()
    : route.fulfill({contentType: 'application/x-ndjson', body: lineStreams.textOf({
      id: firstGame, variant: 'standard', status: 'resign', winner: 'black', source: 'friend', lastMoveAt: Date.now(),
      lastFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 1', moves: 'e4 e5 Nf3 Nc6',
      players: {white: {user: player}, black: {user: person}}
    })}));
};

// the lines Lichess's keepAliveStream sends, the challenge first, all at once since a route answers in one piece
const acceptsChallenge = async (context: BrowserContext): Promise<void> => {
  await context.route(`**/lichess/api/challenge/${person.name}`, route => route.fulfill({
    contentType: 'application/x-ndjson',
    body: lineStreams.textOf({id: firstGame, status: 'created', rated: false, color: 'white', finalColor: 'white'}) +
      lineStreams.textOf({done: 'accepted'})
  }));
};

export const standInGames = {
  acceptsChallenge,
  listsOneGoing,
  listsNoneGoing,
  listsOneResigned,
  answersForFinished: (page: Page): Promise<unknown> =>
    page.waitForResponse(answer => answer.url().includes(finishedGames) && not(isAboutOneFriend(answer.url()))),
  address: `games/?games-board=${firstGame}#chess-game`,
  opensFor: async (context: BrowserContext, {side = 'white', opponent = 'computer', minutes}: OpenedGame = {}) => {
    const game = await streamed(context, firstGame, opponent, minutes);
    game.takes(side);
    // `player` in Lichess's answer is whose turn it is, never which side the player has
    await context.route('**/lichess/api/challenge/ai', route =>
      route.fulfill({status: 201, json: {id: firstGame, player: 'white'}}));
    const theirs = side === 'white' ? 'black' : 'white';
    const chatsAddress = `**/lichess/api/board/game/${firstGame}/chat`;
    await context.route(chatsAddress, async route => {
      if (route.request().method() !== 'POST') return route.fulfill({json: game.chat()});
      await route.fulfill({json: {ok: true}});
      return game.hearsPlayer(new URLSearchParams(route.request().postData() ?? '').get('text') ?? '');
    });
    const answersMoves = (replies: readonly string[]): Promise<unknown> =>
      context.route(`**/lichess/api/board/game/${firstGame}/move/*`, async route => {
        await route.fulfill({json: {ok: true}});
        [route.request().url().split('/').pop() ?? '', ...replies].forEach(game.plays);
      });
    return {
      plays: game.plays,
      movesPlayed: game.movesPlayed,
      says: game.says,
      holdsChat: async () => {
        const letIn = Promise.withResolvers<void>();
        await context.route(chatsAddress, async route => {
          await letIn.promise;
          return route.fallback();
        });
        return letIn.resolve;
      },
      takesEachMove: () => answersMoves([]),
      answersMoveWith: (reply: string) => answersMoves([reply]),
      takesResignation: () => context.route(`**/lichess/api/board/game/${firstGame}/resign`, async route => {
        await route.fulfill({json: {ok: true}});
        game.ends('resign', theirs);
      }),
      theirResignation: () => game.ends('resign', side),
      offersDraw: () => game.offersDraw(theirs),
      takesDecline: () => context.route(`**/lichess/api/board/game/${firstGame}/draw/no`, async route => {
        await route.fulfill({json: {ok: true}});
        game.declinesDraw(side);
      })
    };
  }
};
