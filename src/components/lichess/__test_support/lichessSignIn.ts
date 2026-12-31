import {delay, http, HttpResponse} from 'msw';
import {environment} from '@transport';
import {server} from '@__test_support/server';

const accessGiven = () => HttpResponse.json({token_type: 'Bearer', access_token: 'lio_madeUp', expires_in: 3600});

const answers = (name = 'Ryan_D'): void => server.use(
  http.post(`${environment.lichessDomain}/api/token`, accessGiven),
  http.get(`${environment.lichessDomain}/api/account`, () => HttpResponse.json({username: name}))
);

const accessAskedFor = (): Record<string, string>[] => {
  const asked: Record<string, string>[] = [];
  server.use(http.post(`${environment.lichessDomain}/api/token`, async ({request}) => {
    asked.push(Object.fromEntries(new URLSearchParams(await request.text())));
    return accessGiven();
  }));
  return asked;
};

const answersWith = (status: number): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, () => new HttpResponse(null, {status})));

const staysSilentAt = (method: 'get' | 'post', path: string): Promise<void> => new Promise(hearsRequest => {
  server.use(http[method](`${environment.lichessDomain}${path}`, async () => {
    hearsRequest();
    await delay('infinite');
    return new HttpResponse(null);
  }));
});

const keepsPlayerWaiting = () => ({asked: staysSilentAt('post', '/api/token')});

const holdsItsAnswer = (name = 'Ryan_D') => {
  const heard: ((answer: () => Response) => void)[] = [];
  const held = new Promise<() => Response>(resolve => heard.push(resolve));
  const lets = (answer: () => Response): void => heard.forEach(hear => hear(answer));
  answers(name);
  server.use(http.post(`${environment.lichessDomain}/api/token`, async () => (await held)()));
  return {lets: {
    answer: (): void => lets(accessGiven),
    refuse: (): void => lets(() => new Response(null, {status: 400})),
    beBusy: (): void => lets(() => new Response(null, {status: 429})),
    beOutOfReach: (): void => lets(() => Response.error())
  }};
};

const keepsNameBack = () => {
  answers();
  return {asked: staysSilentAt('get', '/api/account')};
};

const isOutOfReach = (): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, () => HttpResponse.error()));

const keepsAccess = (): void =>
  server.use(http.delete(`${environment.lichessDomain}/api/token`, () => HttpResponse.error()));

const leavesAccessUnanswered = (): void =>
  server.use(http.delete(`${environment.lichessDomain}/api/token`, async () => {
    await delay('infinite');
    return new HttpResponse(null);
  }));

export const lichessSignIn = {
  answers, accessAskedFor, answersWith, keepsPlayerWaiting, keepsNameBack, isOutOfReach, holdsItsAnswer,
  keepsAccess, leavesAccessUnanswered
};
