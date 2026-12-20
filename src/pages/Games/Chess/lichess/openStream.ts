import {maybe} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {http, HTTPError} from '@transport';
import {bearing} from './bearing';
import {Rest} from './minuteOfRest';
import {OpenStreamChange, openStreamChange} from './openStreamChange';
import {patience} from './patience';

export type WhyBehind = 'busy' | 'silent';

type Asked<Refusal> = {
  readonly address: string;
  readonly token: string;
  readonly rest: Rest;
  readonly refusals: Partial<Record<HTTPError, Refusal>>;
};

type Told<Refusal> = {
  readonly hears: (line: string) => void;
  readonly behind: (why: WhyBehind) => void;
  readonly refused: (refusal: Refusal) => void;
};

type OpenStream = {
  readonly settles: () => void;
  readonly finishes: () => void;
  readonly letsGo: () => void;
};

type Standing = {readonly isSettled: boolean; readonly drops: number; readonly isFinished: boolean};

const initial: Standing = {isSettled: false, drops: 0, isFinished: false};

const reduce = (standing: Standing, change: OpenStreamChange): Standing => unions.caseOf(change, 'type', {
  lineHeard: (): Standing => ({...standing, drops: standing.isSettled ? 0 : standing.drops}),
  settled: (): Standing => ({...standing, isSettled: true}),
  dropped: (): Standing => ({...standing, isSettled: false, drops: standing.drops + 1}),
  finished: (): Standing => ({...standing, isFinished: true})
});

// Lichess sends an empty line about every seven seconds, "to prevent the client and proxies from closing the stream"
const silenceInMilliseconds = 20_000;

const firstWaitInMilliseconds = 1000;

const longestWaitInMilliseconds = 60_000;

const millisecondsToWait = (drops: number): number =>
  Math.min(longestWaitInMilliseconds, firstWaitInMilliseconds * 2 ** (drops - 1));

const listen = <Refusal>(
  {address, token, rest, refusals}: Asked<Refusal>, {hears, behind, refused}: Told<Refusal>
): OpenStream => {
  const stream = store<Standing, OpenStreamChange>({slice: {initial, reduce}});
  const lettingGo = new AbortController();

  const letsGo = (): void => {
    stream.dispatch(openStreamChange.finished());
    lettingGo.abort();
  };

  const rests = (): void => {
    behind('busy');
    rest.whenOver(opens);
  };

  const dropped = (error: HTTPError): void => {
    if (stream.state.isFinished) return;
    rest.told(error);
    maybe(refusals[error]).either(
      refusal => {
        letsGo();
        refused(refusal);
      },
      () => {
        stream.dispatch(openStreamChange.dropped());
        if (rest.isOn()) return rests();
        behind('silent');
        setTimeout(opens, millisecondsToWait(stream.state.drops));
      }
    );
  };

  const opens = (): void => {
    if (stream.state.isFinished) return;
    if (rest.isOn()) return rests();
    const {signal, heard} = patience.runsOutInSilence(silenceInMilliseconds, lettingGo.signal);
    http.lines(address, line => {
      if (stream.state.isFinished) return;
      stream.dispatch(openStreamChange.lineHeard());
      heard();
      hears(line);
    }, {...bearing(token), signal})
      .onSuccess(() => dropped(HTTPError.NETWORK_ERROR))
      .onFailure(dropped);
  };

  opens();
  return {
    settles: () => stream.dispatch(openStreamChange.settled()),
    finishes: () => stream.dispatch(openStreamChange.finished()),
    letsGo
  };
};

export const openStream = {listen};
