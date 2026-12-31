import {delay, http, HttpResponse} from 'msw';
import {asyncSuccess} from '@ryandur/sand';
import {millisecondsInSecond} from 'date-fns/constants';
import {server} from '@__test_support/server';
import {Requests} from '../requestQueue';

const longestWatchInSeconds = 30;

const at = (address: string) => {
  const arrival = new Promise<void>(arrives => {
    server.use(http.all(address, async () => {
      arrives();
      await delay('infinite');
      return new HttpResponse(null);
    }));
  });
  vi.useFakeTimers({toFake: ['setTimeout', 'clearTimeout']});
  onTestFinished(() => {
    vi.useRealTimers();
  });

  const secondsUntil = async (answer: Promise<unknown>): Promise<number> => {
    const answers: unknown[] = [];
    void answer.then(heard => void answers.push(heard));
    await arrival;
    const secondsFrom = async (seconds: number): Promise<number> => {
      if (answers.length > 0 || seconds === longestWatchInSeconds) return seconds;
      await vi.advanceTimersByTimeAsync(millisecondsInSecond);
      return secondsFrom(seconds + 1);
    };
    return secondsFrom(0);
  };

  const moveAfterLeaving = async (lichessRequests: Requests, leaving: AbortController): Promise<string | null> => {
    await arrival;
    const move = lichessRequests.ask(() => asyncSuccess('played'));
    leaving.abort();
    return move.orNull();
  };

  return {secondsUntil, moveAfterLeaving};
};

export const silentLichess = {at};
