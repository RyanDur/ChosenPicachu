import {maybe} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {bodyLines, http, HTTPError} from '@transport';
import type {LichessTime} from './lichessTime';
import {tokenHeader} from './tokenHeader';
import {Rest, RequestTimeouts} from './requestQueue';
import {OpenStreamChange, openStreamChange} from './openStreamChange';

export type LagReason = 'busy' | 'silent';

export type LineVerdict = 'settles' | 'goes on' | 'ends';

export type StreamWaits = {
  readonly rest: Rest;
  readonly timeouts: RequestTimeouts;
  readonly after: LichessTime['after'];
};

type StreamRequest<Refusal> = StreamWaits & {
  readonly address: string;
  readonly token: string;
  readonly refusals: Partial<Record<HTTPError, Refusal>>;
};

type StreamListener<Refusal> = {
  readonly hears: (line: string) => LineVerdict;
  readonly behind: (why: LagReason) => void;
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

const reduce = (connection: Connection, change: OpenStreamChange): Connection => unions.caseOf(connection, {
  opening: ({drops}): Connection => unions.caseOf(change, {
    lineHeard: (): Connection => connection,
    settled: (): Connection => ({type: 'settled', drops}),
    dropped: (): Connection => ({type: 'opening', drops: drops + 1}),
    finished: (): Connection => ({type: 'finished'})
  }),
  settled: ({drops}): Connection => unions.caseOf(change, {
    lineHeard: (): Connection => ({type: 'settled', drops: 0}),
    settled: (): Connection => ({type: 'settled', drops: 0}),
    dropped: (): Connection => ({type: 'opening', drops: drops + 1}),
    finished: (): Connection => ({type: 'finished'})
  }),
  finished: (): Connection => connection
});

// Lichess sends an empty line about every seven seconds, "to prevent the client and proxies from closing the stream"
const silenceInMilliseconds = 20_000;

const changeAfter: Record<LineVerdict, OpenStreamChange> = {
  settles: openStreamChange.settled(),
  'goes on': openStreamChange.lineHeard(),
  ends: openStreamChange.finished()
};

const firstWaitInMilliseconds = 1000;

const longestWaitInMilliseconds = 60_000;

const millisecondsToWait = (drops: number): number =>
  Math.min(longestWaitInMilliseconds, firstWaitInMilliseconds * 2 ** (drops - 1));

const listen = <Refusal>(
  {address, token, rest, timeouts, after, refusals}: StreamRequest<Refusal>,
  {hears, behind, refused}: StreamListener<Refusal>
): OpenStream => {
  const connection = store<Connection, OpenStreamChange>({slice: {initial, reduce}});
  const lettingGo = new AbortController();
  const isFinished = (): boolean => unions.someCaseOf(connection.state, {finished: (): boolean => true}).orElse(false);

  connection.subscribe(() => {
    if (isFinished()) lettingGo.abort();
  });

  const letsGo = (): void => connection.dispatch(openStreamChange.finished());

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
        connection.dispatch(openStreamChange.dropped());
        if (rest.isOn()) return rests();
        behind('silent');
        unions.someCaseOf(connection.state, {opening: ({drops}): number => millisecondsToWait(drops)})
          .map(wait => after(wait, opens));
      }
    );
  };

  const opens = (): void => {
    if (isFinished()) return;
    if (rest.isOn()) return rests();
    const {signal, whileListening} = timeouts.signalAfterSilence(silenceInMilliseconds, lettingGo.signal);
    http.body(address, {headers: tokenHeader.with(token), signal})
      .mBind(bodyLines.each(whileListening(line => connection.dispatch(changeAfter[hears(line)]))))
      .onSuccess(() => dropped(HTTPError.NETWORK_ERROR))
      .onFailure(dropped);
  };

  opens();
  return {
    letsGo
  };
};

export const openStream = {listen};
