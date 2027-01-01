import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {maybe, not} from '@ryandur/sand';
import {environment} from '@transport';
import {server} from '@__test_support/server';

type LichessJson = Record<string, unknown>;

type Answer = {readonly friend: string; readonly lets: (answer: Response) => void; readonly isDropped: () => boolean};

const following = `${environment.lichessDomain}/api/rel/following`;

const status = `${environment.lichessDomain}/api/users/status`;

const playersGames = `${environment.lichessDomain}/api/games/user/:name`;

const linesOf = (lines: readonly LichessJson[]): HttpResponse<string> =>
  new HttpResponse(lines.map(line => `${JSON.stringify(line)}\n`).join(''));

const someone = (username: string, rating?: number): LichessJson => ({
  id: username.toLowerCase(), username, perfs: {
    rapid: maybe(rating).map(known => ({games: 12, rating: known})).orElse({games: 0, rating: 1500})
  }
});

const manyOf = (count: number): readonly LichessJson[] =>
  Array.from({length: count}, (_, at) => someone(`friend_${at + 1}`, 1500));

const areAt = (followed: readonly LichessJson[]): readonly string[] => {
  const tokens: string[] = [];
  server.use(http.get(following, ({request}) => {
    tokens.push(String(request.headers.get('authorization')));
    return linesOf(followed);
  }));
  return tokens;
};

const areRefused = (status: number): void =>
  server.use(http.get(following, () => new HttpResponse(null, {status})));

const areCutShort = (followed: readonly LichessJson[]): void => {
  const encoder = new TextEncoder();
  server.use(http.get(following, () => new HttpResponse(new ReadableStream({
    start: stream => {
      followed.forEach(line => stream.enqueue(encoder.encode(`${JSON.stringify(line)}\n`)));
      setTimeout(() => stream.error(new Error('the line went dead')), 20);
    }
  }))));
};

const idsAsked = (request: Request): readonly string[] =>
  maybe(new URL(request.url).searchParams.get('ids')).map(ids => ids.split(',')).orElse([]);

const areAround = (
  around: Readonly<Record<string, 'online' | 'playing'>>, unknownToLichess = ''
): (readonly string[])[] => {
  const asked: (readonly string[])[] = [];
  server.use(http.get(status, ({request}) => {
    const ids = idsAsked(request);
    asked.push(ids);
    return HttpResponse.json(ids.filter(id => id !== unknownToLichess).map(id =>
      ({id, name: id, ...maybe(around[id]).map((now): LichessJson => ({online: true, [now]: true})).orElse({})})));
  }));
  return asked;
};

const areNotSeen = (refusal: number): void =>
  server.use(http.get(status, () => new HttpResponse(null, {status: refusal})));

const areSeenUnreadably = (): void =>
  server.use(http.get(status, () => HttpResponse.json({online: 'marco_egret'})));

const areSeenAsPage = (): void =>
  server.use(http.get(status, () => HttpResponse.html('<html lang="en"><body>Down for maintenance</body></html>')));

const friendAsked = (request: Request): string => maybe(new URL(request.url).searchParams.get('vs')).orElse('');

const playedAt = (times: Readonly<Record<string, number>>): string[] => {
  const asked: string[] = [];
  server.use(http.get(playersGames, ({request}) => {
    const friend = friendAsked(request);
    if (friend) asked.push(friend);
    return linesOf(maybe(times[friend]).map(lastMoveAt => [{id: 'iet0Heir', status: 'mate', lastMoveAt}]).orElse([]));
  }));
  return asked;
};

const abortedAsManyAsAsked = (): void => server.use(http.get(playersGames, ({request}) => {
  const asked = Number(new URL(request.url).searchParams.get('max'));
  return linesOf(Array.from({length: asked}, (_, at) => ({id: `aborted${at}`, status: 'aborted', lastMoveAt: 99})));
}));

const gamesRefused = (status: number): string[] => {
  const asked: string[] = [];
  server.use(http.get(playersGames, ({request}) => {
    const friend = friendAsked(request);
    if (not(friend)) return linesOf([]);
    asked.push(friend);
    return new HttpResponse(null, {status});
  }));
  return asked;
};

const heldAt = (address: string, isHeld: (request: Request) => boolean) => {
  const answers: Answer[] = [];
  server.use(http.get(address, ({request}) => isHeld(request)
    ? new Promise<Response>(resolve => answers.push({
      friend: friendAsked(request), lets: resolve, isDropped: () => request.signal.aborted
    }))
    : undefined));
  return {
    asked: (): readonly string[] => answers.map(({friend}) => friend),
    next: (time = 1): Promise<Answer> => waitFor(() => {
      expect(answers.length).toBeGreaterThanOrEqual(time);
      return answers[time - 1];
    })
  };
};

export const followedPlayers = {
  someone, manyOf, linesOf, areAt, areRefused, areCutShort, areAround, areNotSeen, areSeenUnreadably, areSeenAsPage,
  playedAt,
  abortedAsManyAsAsked,
  gamesRefused,
  areHeld: () => heldAt(following, () => true),
  gamesAreHeld: () => heldAt(playersGames, request => friendAsked(request) !== '')
};
