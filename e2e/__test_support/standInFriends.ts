import type {BrowserContext} from '@playwright/test';
import {has, maybe} from '@ryandur/sand';
import {timeLengths} from '../../src/components/dates/timeLengths';

type FollowedPlayer = {
  readonly name: string;
  readonly rapid?: number;
  readonly daysAgo?: number;
  readonly now?: 'online' | 'playing';
};

const lineFor = (line: object): string => `${JSON.stringify(line)}\n`;

const lined = (lines: readonly object[]) => ({contentType: 'application/x-ndjson', body: lines.map(lineFor).join('')});

const someone = ({name, rapid}: FollowedPlayer): object => ({
  id: name,
  username: name,
  perfs: {rapid: maybe(rapid).map(rating => ({games: 12, rating})).orElse({games: 0, rating: 1500})}
});

const lastGameWith = ({daysAgo}: FollowedPlayer): readonly object[] =>
  maybe(daysAgo).map(days => [
    {id: 'iet0Heir', status: 'mate', lastMoveAt: Date.now() - days * timeLengths.millisecondsInDay}
  ]).orElse([]);

const follows = async (context: BrowserContext, followed: readonly FollowedPlayer[]): Promise<void> => {
  await context.route('**/lichess/api/rel/following', route => route.fulfill(lined(followed.map(someone))));
  await context.route('**/lichess/api/users/status?*', route => {
    const ids = maybe(new URL(route.request().url()).searchParams.get('ids')).orElse('').split(',');
    return route.fulfill({json: followed.filter(({name}) => ids.includes(name)).map(({name, now}) =>
      ({id: name, name, online: has(now), playing: now === 'playing'}))});
  });
  await context.route('**/lichess/api/games/user/*', route => {
    const friend = new URL(route.request().url()).searchParams.get('vs');
    return route.fulfill(lined(followed.filter(({name}) => name === friend).flatMap(lastGameWith)));
  });
};

const canFind = async (context: BrowserContext, players: readonly FollowedPlayer[]): Promise<void> => {
  await context.route('**/lichess/api/player/autocomplete?*', route => {
    const term = maybe(new URL(route.request().url()).searchParams.get('term')).orElse('');
    const result = players.filter(({name}) => name.startsWith(term)).map(({name}) => ({id: name, name}));
    return route.fulfill({json: {result}});
  });
  await context.route('**/lichess/api/users', route => {
    const asked = maybe(route.request().postData()).orElse('').split(',');
    return route.fulfill({json: players.filter(({name}) => asked.includes(name)).map(someone)});
  });
  await context.route('**/lichess/api/rel/follow/*', route => route.fulfill({json: {ok: true}}));
  await context.route('**/lichess/api/user/*', route => {
    const asked = new URL(route.request().url()).pathname.split('/').at(-1);
    return route.fulfill(maybe(players.find(({name}) => name === asked))
      .map((player): object => ({json: {...someone(player), following: true}}))
      .orElse({status: 404, json: {error: 'Not found'}}));
  });
};

const named = ['marco_egret', 'iris_mori', 'quinn_young', 'vera_petrov', 'ana_lima', 'bjorn_dahl', 'chidi_okoro', 'dara_lynch'];

const now = ['playing', 'online', undefined, undefined] as const;

const daysAgo = [0, 1, 2, 8, 22, 31, undefined, 400];

export const standInFriends = {
  follows,
  canFind,
  mayNotBeRead: async (context: BrowserContext): Promise<void> => {
    await context.route('**/lichess/api/rel/following', route =>
      route.fulfill({status: 403, json: {error: 'Missing scope'}}));
  },
  manyOf: (count: number): readonly FollowedPlayer[] => Array.from({length: count}, (_, at) => ({
    name: at < named.length ? named[at] : `${named[at % named.length]}_${at}`,
    rapid: at % 4 === 3 ? undefined : 1400 + at * 17,
    daysAgo: daysAgo[at % daysAgo.length],
    now: now[at % now.length]
  })),
  address: 'games/?games-tab=friends'
};
