import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {not} from '@ryandur/sand';
import {server} from '@__test_support/server';

type Line = Record<string, unknown>;

type Stream = {
  readonly isLive: () => boolean;
  readonly sends: (line: Line) => void;
  readonly sendsTogether: (lines: readonly Line[]) => void;
  readonly staysOpen: () => void;
  readonly closes: () => void;
  readonly breaks: () => void;
};

const written = (line: Line): string => `${JSON.stringify(line)}\n`;

const openedAt = (address: string) => {
  const opened: Stream[] = [];
  const tokens: (string | null)[] = [];
  const encoder = new TextEncoder();
  server.use(http.get(address, ({request}) => {
    tokens.push(request.headers.get('authorization'));
    return new HttpResponse(new ReadableStream<Uint8Array>({
      start: body => {
        const over = new AbortController();
        const breaks = (): void => {
          over.abort();
          body.error(new Error('the line went dead'));
        };
        // a browser breaks the body off when its request is aborted, and msw does not
        request.signal.addEventListener('abort', breaks);
        opened.push({
          isLive: () => not(over.signal.aborted),
          sends: line => body.enqueue(encoder.encode(written(line))),
          sendsTogether: lines => body.enqueue(encoder.encode(lines.map(written).join(''))),
          staysOpen: () => body.enqueue(encoder.encode('\n')),
          closes: () => {
            over.abort();
            body.close();
          },
          breaks
        });
      }
    }));
  }));
  return {
    tokens,
    timesOpened: (): number => opened.length,
    live: (): Promise<Stream> => waitFor(() => {
      const live = opened.filter(({isLive}) => isLive());
      expect(live).not.toHaveLength(0);
      return live[live.length - 1];
    }),
    opens: async (time: number): Promise<Stream> => {
      await vi.waitFor(() => expect(opened.length).toBeGreaterThanOrEqual(time));
      return opened[time - 1];
    }
  };
};

export const lichessStreams = {openedAt};
