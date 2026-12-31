import {delay, http, HttpResponse} from 'msw';
import {asyncSuccess} from '@ryandur/sand';
import {millisecondsInSecond} from 'date-fns/constants';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';
import {Requests} from '../requestQueue';

const longestWatchInSeconds = 30;

const at = (address: string) => {
  const asked: string[] = [];
  server.use(http.all(address, async ({request}) => {
    asked.push(request.url);
    await delay('infinite');
    return new HttpResponse(null);
  }));
  heldClock.hold();
  onTestFinished(() => {
    vi.useRealTimers();
  });
  const requestArrives = (): Promise<void> => vi.waitFor(() => expect(asked).toHaveLength(1));

  const secondsUntil = async (answer: Promise<unknown>): Promise<number> => {
    const answers: unknown[] = [];
    void answer.then(heard => void answers.push(heard));
    await requestArrives();
    const secondsFrom = async (seconds: number): Promise<number> => {
      if (answers.length > 0 || seconds === longestWatchInSeconds) return seconds;
      await heldClock.moves(millisecondsInSecond);
      return secondsFrom(seconds + 1);
    };
    return secondsFrom(0);
  };

  const moveAfterLeaving = async (lichessRequests: Requests, leaving: AbortController): Promise<string | null> => {
    await requestArrives();
    const move = lichessRequests.ask(() => asyncSuccess('played'));
    leaving.abort();
    return move.orNull();
  };

  return {secondsUntil, moveAfterLeaving};
};

export const silentLichess = {at};
