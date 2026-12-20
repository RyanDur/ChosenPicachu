import {maybe} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {http, HTTPError} from '@transport';
import {bearing} from './bearing';
import {Rest} from './minuteOfRest';
import {OpenStreamChange, openStreamChange} from './openStreamChange';
import {patience} from './patience';

export type WhyBehind = 'busy' | 'silent';

export type Heard = 'settles' | 'goes on' | 'ends';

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
  readonly letsGo: () => void;
};

type Connection =
  | {readonly type: 'opening'; readonly drops: number}
  | {readonly type: 'settled'; readonly drops: number}
  | {readonly type: 'finished'};

const initial: Connection = {type: 'opening', drops: 0};

const reduce = (connection: Connection, change: OpenStreamChange): Connection => unions.caseOf(connection, 'type', {
  opening: ({drops}): Connection => unions.caseOf(change, 'type', {
    lineHeard: (): Connection => connection,
    settled: (): Connection => ({type: 'settled', drops}),
    dropped: (): Connection => ({type: 'opening', drops: drops + 1}),
    finished: (): Connection => ({type: 'finished'})
  }),
  settled: ({drops}): Connection => unions.caseOf(change, 'type', {
    lineHeard: (): Connection => ({type: 'settled', drops: 0}),
    settled: (): Connection => connection,
    dropped: (): Connection => ({type: 'opening', drops: drops + 1}),
    finished: (): Connection => ({type: 'finished'})
  }),
  finished: (): Connection => connection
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
  const isFinished = (): boolean =>
    unions.someCaseOf(stream.state, 'type', {finished: (): boolean => true}).orElse(false);
  const answers: Record<Heard, () => void> = {
    settles: () => stream.dispatch(openStreamChange.settled()),
    'goes on': () => undefined,
    ends: () => stream.dispatch(openStreamChange.finished())
  };

  const letsGo = (): void => {
    stream.dispatch(openStreamChange.finished());
    lettingGo.abort();
  };

  const rests = (): void => {
    behind('busy');
    rest.whenOver(opens);
  };

  const dropped = (error: HTTPError): void => {
    if (isFinished()) return;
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
        unions.someCaseOf(stream.state, 'type', {opening: ({drops}): number => millisecondsToWait(drops)})
          .map(wait => setTimeout(opens, wait));
      }
    );
  };

  const opens = (): void => {
    if (isFinished()) return;
    if (rest.isOn()) return rests();
    const {signal, heard} = patience.runsOutInSilence(silenceInMilliseconds, lettingGo.signal);
    http.lines(address, line => {
      if (isFinished()) return;
      stream.dispatch(openStreamChange.lineHeard());
      heard();
      answers[hears(line)]();
    }, {...bearing(token), signal})
      .onSuccess(() => dropped(HTTPError.NETWORK_ERROR))
      .onFailure(dropped);
  };

  opens();
  return {
    letsGo
  };
};

export const openStream = {listen};
