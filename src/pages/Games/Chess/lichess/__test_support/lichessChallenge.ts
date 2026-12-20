import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';

type Answer = {
  readonly sends: (line: object) => void;
  readonly staysOpen: () => void;
  readonly closes: () => void;
  readonly breaks: () => void;
  readonly isLetGo: () => boolean;
};

// the fields Lichess's JsonView.scala writes for a challenge, cut down to the ones a reader would tell it by
const sent = {id: 'Xe0KZgVJ', status: 'created', rated: false, color: 'white', finalColor: 'white'};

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
          sends: line => body.enqueue(encoder.encode(`${JSON.stringify(line)}\n`)),
          staysOpen: () => body.enqueue(encoder.encode('\n')),
          closes: () => body.close(),
          breaks,
          isLetGo: () => request.signal.aborted
        });
      }
    })
  )));
  return (): Promise<Answer> => vi.waitFor(() => {
    expect(answers).toHaveLength(1);
    return answers[0];
  });
};

export const lichessChallenge = {sent, answersAt};
