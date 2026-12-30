import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';

type Answer = {
  readonly sends: (line: object) => void;
  readonly sendsTogether: (lines: readonly object[]) => void;
  readonly staysOpen: () => void;
  readonly closes: () => void;
  readonly breaks: () => void;
  readonly isLetGo: () => boolean;
};

type AskedChallenge = {readonly friend: string; readonly fields: Record<string, string>};

// the fields Lichess's JsonView.scala writes for a challenge, cut down to the ones a reader would tell it by
const sent = {id: 'Xe0KZgVJ', status: 'created', rated: false, color: 'white', finalColor: 'white'};

const written = (line: object): string => `${JSON.stringify(line)}\n`;

const answersAt = (lichess: string) => {
  const answers: Answer[] = [];
  const encoder = new TextEncoder();
  server.use(http.post(`${lichess}/api/challenge/:name`, ({request}) => new HttpResponse(
    new ReadableStream<Uint8Array>({
      start: body => {
        const breaks = (): void => body.error(new Error('the line went dead'));
        // a browser breaks the body off when its request is aborted, and msw does not
        request.signal.addEventListener('abort', breaks);
        answers.push({
          sends: line => body.enqueue(encoder.encode(written(line))),
          sendsTogether: lines => body.enqueue(encoder.encode(lines.map(written).join(''))),
          staysOpen: () => body.enqueue(encoder.encode('\n')),
          closes: () => body.close(),
          breaks,
          isLetGo: () => request.signal.aborted
        });
      }
    })
  )));
  return (time = 1): Promise<Answer> => vi.waitFor(() => {
    expect(answers.length).toBeGreaterThanOrEqual(time);
    return answers[time - 1];
  });
};

const refusedAt = (lichess: string, status: number): AskedChallenge[] => {
  const asked: AskedChallenge[] = [];
  server.use(http.post(`${lichess}/api/challenge/:name`, async ({params, request}) => {
    asked.push({
      friend: String(params.name), fields: Object.fromEntries(new URLSearchParams(await request.text()))
    });
    return HttpResponse.json({error: 'no'}, {status});
  }));
  return asked;
};

const findsNoPlayerAt = (lichess: string): void => {
  server.use(http.get(`${lichess}/api/user/:name`, () => HttpResponse.json({error: 'Not found'}, {status: 404})));
};

export const lichessChallenge = {sent, answersAt, refusedAt, findsNoPlayerAt};
