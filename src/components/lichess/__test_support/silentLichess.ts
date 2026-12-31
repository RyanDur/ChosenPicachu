import {delay, http, HttpResponse} from 'msw';
import {asyncSuccess} from '@ryandur/sand';
import {timeLengths} from '@components/dates';
import {server} from '@__test_support/server';
import {steppedLichess} from './steppedLichess';

const {millisecondsInSecond} = timeLengths;

const longestWatchInSeconds = 30;

const at = (address: string) => {
  const arrival = new Promise<AbortSignal>(arrives => {
    server.use(http.all(address, async ({request}) => {
      arrives(request.signal);
      await delay('infinite');
      return new HttpResponse(null);
    }));
  });
  const {request, passes} = steppedLichess();

  const secondsUntilLetGo = async (): Promise<number> => {
    const lettingGo = await arrival;
    const secondsFrom = async (seconds: number): Promise<number> => {
      if (lettingGo.aborted || seconds === longestWatchInSeconds) return seconds;
      await passes(millisecondsInSecond);
      return secondsFrom(seconds + 1);
    };
    return secondsFrom(0);
  };

  const asksToMove = async (): Promise<readonly string[]> => {
    await arrival;
    const answers: string[] = [];
    request.lichessRequests.ask(() => asyncSuccess('played')).onSuccess(answer => void answers.push(answer));
    return answers;
  };

  return {request, passes, secondsUntilLetGo, asksToMove};
};

export const silentLichess = {at};
