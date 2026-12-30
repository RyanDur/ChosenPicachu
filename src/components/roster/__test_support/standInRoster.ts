import {http, HttpResponse, JsonBodyType} from 'msw';
import {onTestFinished} from 'vitest';
import {environment} from '@transport';
import {User} from '../profile';
import {server} from '@__test_support/server';

const {usersDomain} = environment;

const noContent = () => new HttpResponse(null, {status: 204});
const troubled = () => HttpResponse.json({}, {status: 500});

const rosterAnswers = (people: readonly User[]) => http.get(usersDomain, () => HttpResponse.json(people));

export const standInRoster = {
  lists: (people: readonly User[]) =>
    server.use(rosterAnswers(people)),
  answers: (body: JsonBodyType) =>
    server.use(http.get(usersDomain, () => HttpResponse.json(body))),
  hearsAsks: (people: readonly User[], controlled: () => boolean): () => readonly boolean[] => {
    const asked: boolean[] = [];
    server.use(http.get(usersDomain, () => {
      asked.push(controlled());
      return HttpResponse.json(people);
    }));
    return () => asked;
  },
  isUnreachable: () =>
    server.use(
      http.all(usersDomain, () => HttpResponse.error()),
      http.all(`${usersDomain}/*`, () => HttpResponse.error())
    ),
  refuses: () => server.use(http.get(usersDomain, troubled)),
  refusesAdd: () => server.use(http.post(usersDomain, troubled)),
  refusesRemoval: (id: string) => server.use(http.delete(`${usersDomain}/${id}`, troubled)),
  neverAnswersUpdate: (id: string) =>
    server.use(http.put(`${usersDomain}/${id}`, () => new Promise<never>(() => undefined))),
  refusesUpdate: (id: string) => server.use(http.put(`${usersDomain}/${id}`, troubled)),
  takesAdd: (rosterAfter: readonly User[]): () => unknown => {
    let sent: unknown;
    server.use(http.post(usersDomain, async ({request}) => {
      sent = await request.json();
      return HttpResponse.json(rosterAfter, {status: 201});
    }));
    return () => sent;
  },
  hearsAdds: (): () => readonly unknown[] => {
    const sent: unknown[] = [];
    server.use(http.post(usersDomain, async ({request}) => {
      sent.push(await request.json());
      return HttpResponse.json([], {status: 201});
    }));
    return () => sent;
  },
  holdsAdds: (rosterAfter: readonly User[] = []): {heard: () => number; answer: () => void} => {
    let heard = 0;
    let answer: () => void = () => undefined;
    const answered = new Promise<void>(resolve => {
      answer = resolve;
    });
    server.use(http.post(usersDomain, async () => {
      heard += 1;
      await answered;
      return HttpResponse.json(rosterAfter, {status: 201});
    }));
    return {heard: () => heard, answer: () => answer()};
  },
  holdsRemoval: (id: string, rosterAfter: readonly User[]): {
    answer: () => void;
    rosterAnswered: Promise<void>;
  } => {
    let answer: () => void = () => undefined;
    const answered = new Promise<void>(resolve => {
      answer = resolve;
    });
    let rosterHeard: () => void = () => undefined;
    const rosterAnswered = new Promise<void>(resolve => {
      rosterHeard = resolve;
    });
    const noted = ({request}: {request: Request}): void => {
      if (request.method !== 'GET' || request.url !== new URL(usersDomain, request.url).href) return;
      server.events.removeListener('response:mocked', noted);
      rosterHeard();
    };
    onTestFinished(() => {
      server.events.removeListener('response:mocked', noted);
    });
    server.use(http.delete(`${usersDomain}/${id}`, async () => {
      await answered;
      server.use(rosterAnswers(rosterAfter));
      server.events.on('response:mocked', noted);
      return noContent();
    }));
    return {answer: () => answer(), rosterAnswered};
  },
  takesUpdate: (id: string, rosterAfter: readonly User[]): () => unknown => {
    let sent: unknown;
    server.use(http.put(`${usersDomain}/${id}`, async ({request}) => {
      sent = await request.json();
      server.use(rosterAnswers(rosterAfter));
      return noContent();
    }));
    return () => sent;
  },
  takesRemoval: (id: string, rosterAfter: readonly User[]) =>
    server.use(http.delete(`${usersDomain}/${id}`, () => {
      server.use(rosterAnswers(rosterAfter));
      return noContent();
    }))
};
