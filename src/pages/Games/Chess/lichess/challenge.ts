import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {http, HTTPError} from '@transport';
import {Clock} from '../clock';
import {keptJson} from '../keptJson';
import {Side} from '../model';
import {bearing} from './bearing';
import {ChallengeChange, challengeChange} from './challengeChange';
import {lichessClock} from './lichessClock';
import {WhyNotStarted} from './onlineGame';
import {patience} from './patience';
import {Requests} from './requests';

type Waiting = {readonly type: 'waiting'; readonly id: string};

type Accepted = {readonly type: 'accepted'; readonly id: string};

type Unanswered = {readonly type: 'declined' | 'canceled' | 'lost'};

export type WhyNotSent = WhyNotStarted | 'noSuchPlayer';

type NotSent = {readonly type: 'notSent'; readonly why: WhyNotSent};

export type ChallengeNews = Waiting | Accepted | Unanswered | NotSent;

type Asked = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
  readonly friend: string;
  readonly isListed: boolean;
  readonly side: Side;
  readonly clock?: Clock;
};

type Challenged = {readonly linesHeard: number; readonly id: Maybe<string>; readonly isOver: boolean};

const initial: Challenged = {linesHeard: 0, id: nothing(), isOver: false};

const reduce = (challenged: Challenged, change: ChallengeChange): Challenged => unions.caseOf(change, 'type', {
  lineHeard: (): Challenged => ({...challenged, linesHeard: challenged.linesHeard + 1}),
  sent: ({id}): Challenged => ({...challenged, id: some(id)}),
  over: (): Challenged => ({...challenged, isOver: true})
});

const sent = schema.object({required: {id: schema.string}});

const answered = schema.object({required: {done: schema.literalUnion('accepted', 'declined', 'canceled')}});

// Lichess sends an empty line about every seven seconds, "to prevent the client and proxies from closing the stream"
const silenceInMilliseconds = 20_000;

const reasons: Partial<Record<HTTPError, WhyNotStarted>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent'
};

const send = (
  {lichessRequests, lichess, token, friend, isListed, side, clock}: Asked, tell: (news: ChallengeNews) => void
): () => void => {
  const challenged = store<Challenged, ChallengeChange>({slice: {initial, reduce}});
  const connection = new AbortController();

  const letsGo = (): void => {
    challenged.dispatch(challengeChange.over());
    connection.abort();
  };

  const ends = (news: ChallengeNews): void => {
    if (challenged.state.isOver) return;
    letsGo();
    tell(news);
  };

  const waitsFor = (milliseconds: number): void => {
    const {linesHeard} = challenged.state;
    setTimeout(() => {
      if (challenged.state.linesHeard === linesHeard) connection.abort();
    }, milliseconds);
  };

  const hears = (line: string): void => {
    if (challenged.state.isOver) return;
    challenged.dispatch(challengeChange.lineHeard());
    waitsFor(silenceInMilliseconds);
    keptJson.readBy(sent)(line).map(({id}) => {
      challenged.dispatch(challengeChange.sent(id));
      tell({type: 'waiting', id});
    });
    challenged.state.id.and(keptJson.readBy(answered)(line))
      .map(([id, {done}]) => ends(done === 'accepted' ? {type: done, id} : {type: done}));
  };

  const isNotSent = (why: WhyNotSent): void => ends({type: 'notSent', why});

  // Lichess refuses a name nobody has and a friend who takes no challenges with the same 400
  const looksThePlayerUp = (): void => {
    lichessRequests.ask(() => http.get<unknown>(
      `${lichess}/api/user/${encodeURIComponent(friend)}`, {signal: patience.runsOutAfter(patience.whenStaying)}
    ))
      .onSuccess(() => isNotSent('refused'))
      .onFailure(error => isNotSent(error === HTTPError.NOT_FOUND ? 'noSuchPlayer' : 'refused'));
  };

  const isTurnedDown = (error: HTTPError): void => error === HTTPError.BAD_REQUEST && not(isListed)
    ? looksThePlayerUp()
    : isNotSent(maybe(reasons[error]).orElse('refused'));

  const loses = (): void => ends({type: 'lost'});

  lichessRequests.ask(() => {
    waitsFor(patience.whenStaying);
    return http.postFormForLines(
      `${lichess}/api/challenge/${encodeURIComponent(friend)}`,
      {rated: 'false', color: side, keepAliveStream: 'true', ...lichessClock.fields(clock)},
      {...bearing(token), signal: connection.signal}
    );
  })
    .onSuccess(read => read(hears).onSuccess(loses).onFailure(loses))
    .onFailure(isTurnedDown);

  return letsGo;
};

export const challenge = {send};
