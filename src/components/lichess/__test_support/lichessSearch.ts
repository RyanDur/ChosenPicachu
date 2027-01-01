import {delay, http, HttpResponse} from 'msw';
import {maybe} from '@ryandur/sand';
import {environment} from '@transport';
import {server} from '@__test_support/server';

type Ratings = Readonly<Record<string, number>>;

const lichess = environment.lichessDomain;

const search = `${lichess}/api/player/autocomplete`;

const players = `${lichess}/api/users`;

const follow = `${lichess}/api/rel/follow/:name`;

const theirPage = `${lichess}/api/user/:name`;

// lila sends no more than this (Cached.scala:78, lichess-org/lila)
const mostSent = 12;

const refusing = (status: number) => () => new HttpResponse(null, {status});

const finds = (ratings: Ratings): string[] => {
  const asked: string[] = [];
  server.use(
    http.get(search, ({request}) => {
      const term = maybe(new URL(request.url).searchParams.get('term')).orElse('').toLowerCase();
      asked.push(term);
      // lila refuses fewer than three letters, and answers three with an exact name (userId.scala:94, Cached.scala:83)
      if (term.length < 3) return new HttpResponse('No search term provided', {status: 400});
      const matches = (name: string): boolean =>
        term.length === 3 ? name.toLowerCase() === term : name.toLowerCase().startsWith(term);
      return HttpResponse.json({result: Object.keys(ratings).filter(matches).slice(0, mostSent)
        .map(name => ({id: name.toLowerCase(), name}))});
    }),
    http.get(theirPage, ({params}) => maybe(Object.keys(ratings).find(name => name.toLowerCase() === params.name))
      .map(name => HttpResponse.json({id: name.toLowerCase(), username: name}))
      .orElse(new HttpResponse(null, {status: 404}))),
    http.post(players, async ({request}) => HttpResponse.json((await request.text()).split(',')
      .filter(name => name in ratings)
      .map(name => ({id: name.toLowerCase(), username: name, perfs: {rapid: {games: 3, rating: ratings[name]}}}))))
  );
  return asked;
};

const hasClosed = (name: string): void => server.use(
  http.get(theirPage, () => HttpResponse.json({id: name.toLowerCase(), username: name, disabled: true}))
);

const ratingsAreAskedFor = (): string[] => {
  const asked: string[] = [];
  server.use(http.post(players, async ({request}) => {
    asked.push(await request.text());
    return HttpResponse.json([]);
  }));
  return asked;
};

const lets = (isFollowed: boolean): string[] => {
  const asked: string[] = [];
  server.use(
    http.post(follow, ({params}) => {
      asked.push(String(params.name));
      return HttpResponse.json({ok: true});
    }),
    http.get(theirPage, ({params}) => {
      const name = String(params.name);
      return HttpResponse.json({id: name.toLowerCase(), following: isFollowed && asked.includes(name)});
    })
  );
  return asked;
};

const holdsFollow = () => {
  const heard: (() => void)[] = [];
  const held = new Promise<void>(resolve => heard.push(resolve));
  const asked = lets(true);
  server.use(http.post(follow, async ({params}) => {
    await held;
    asked.push(String(params.name));
    return HttpResponse.json({ok: true});
  }));
  return {asked, lets: (): void => heard.forEach(hear => hear())};
};

export const lichessSearch = {
  holdsFollow,
  finds,
  hasClosed,
  isUnanswered: (): void => server.use(http.get(search, () => delay('infinite'))),
  isRefused: (status: number): void => server.use(http.get(search, refusing(status))),
  ratingsAreRefused: (status: number): void => server.use(http.post(players, refusing(status))),
  ratingsAreAskedFor,
  ratingsAreRefusedOnce: (status: number): void => server.use(http.post(players, refusing(status), {once: true})),
  letsPlayerFollow: () => lets(true),
  saysOkAndFollowsNobody: () => lets(false),
  followIsRefused: (status: number): void => server.use(http.post(follow, refusing(status))),
  followIsLimited: (error: string): void =>
    server.use(http.post(follow, () => HttpResponse.json({error}, {status: 429})))
};
