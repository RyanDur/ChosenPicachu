import {maybe} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {http, HTTPError} from '@transport';
import {bearing} from './bearing';
import {Rest} from './minuteOfRest';
import {OpenStreamChange, openStreamChange} from './openStreamChange';
import {patience} from './patience';

export type WhyBehind = 'busy' | 'silent';

export type Heard = 'settles' | 'goes on';

type Asked<Refusal> = {
  readonly address: string;
  readonly token: string;
  readonly rest: Rest;
  readonly refusals: Partial<Record<HTTPError, Refusal>>;
};

type Told<Refusal> = {
  readonly hears: (line: string) => Heard;
  readonly behind: (why: WhyBehind) => void;
  readonly refused: (refusal: Refusal) => void;
};

type OpenStream = {
  readonly finishes: () => void;
  readonly letsGo: () => void;
};

type Connection = {readonly isSettled: boolean; readonly drops: number; readonly isFinished: boolean};

const initial: Connection = {isSettled: false, drops: 0, isFinished: false};

const reduce = (connection: Connection, change: OpenStreamChange): Connection => unions.caseOf(change, 'type', {
  lineHeard: (): Connection => ({...connection, drops: connection.isSettled ? 0 : connection.drops}),
  settled: (): Connection => ({...connection, isSettled: true}),
  dropped: (): Connection => ({...connection, isSettled: false, drops: connection.drops + 1}),
  finished: (): Connection => ({...connection, isFinished: true})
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
  const stream = store<Connection, OpenStreamChange>({slice: {initial, reduce}});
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
      if (hears(line) === 'settles') stream.dispatch(openStreamChange.settled());
    }, {...bearing(token), signal})
      .onSuccess(() => dropped(HTTPError.NETWORK_ERROR))
      .onFailure(dropped);
  };

  opens();
  return {
    finishes: () => stream.dispatch(openStreamChange.finished()),
    letsGo
  };
};

export const openStream = {listen};
