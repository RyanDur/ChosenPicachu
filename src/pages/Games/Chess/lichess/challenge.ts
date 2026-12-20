import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {http, HTTPError} from '@transport';
import {Clock} from '../clock';
import {keptJson} from '../keptJson';
import {Side} from '../model';
import {bearing} from './bearing';
import {ChallengedChange, challengedChange} from './challengedChange';
import {lichessClock} from './lichessClock';
import {WhyNotStarted} from './onlineGame';
import {patience} from './patience';
import {Requests} from './requests';

type Waiting = {readonly type: 'waiting'; readonly id: string};

type Accepted = {readonly type: 'accepted'; readonly id: string};

type Ended = {readonly type: 'declined' | 'canceled' | 'lost'};

export type WhyNotSent = WhyNotStarted | 'noSuchPlayer';

type NotSent = {readonly type: 'notSent'; readonly why: WhyNotSent};

export type ChallengeNews = Waiting | Accepted | Ended | NotSent;

type Asked = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
  readonly friend: string;
  readonly isListed: boolean;
  readonly side: Side;
  readonly clock?: Clock;
};

type Challenged = {readonly id: Maybe<string>; readonly isAnswered: boolean; readonly isOver: boolean};

const initial: Challenged = {id: nothing(), isAnswered: false, isOver: false};

const reduce = (challenged: Challenged, change: ChallengedChange): Challenged => unions.caseOf(change, 'type', {
  sent: ({id}): Challenged => ({...challenged, id: some(id)}),
  answered: (): Challenged => ({...challenged, isAnswered: true}),
  over: (): Challenged => ({...challenged, isOver: true})
});

const sent = schema.object({required: {id: schema.string}});

const answered = schema.object({required: {done: schema.literalUnion('accepted', 'declined', 'canceled')}});

const reasons: Partial<Record<HTTPError, WhyNotSent>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent',
  [HTTPError.SERVER_ERROR]: 'silent',
  [HTTPError.FORBIDDEN]: 'silent',
  [HTTPError.UNKNOWN]: 'silent',
  [HTTPError.NOT_FOUND]: 'noSuchPlayer'
};

const notLookedUp: Partial<Record<HTTPError, WhyNotSent>> = {
  [HTTPError.NOT_FOUND]: 'noSuchPlayer',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy'
};

// Lichess sends an empty line after 50 seconds with nothing to say (ndJson.addKeepAlive, in lila's ResponseWriter),
// and Play closes a line idle for 75 seconds
const silenceInMilliseconds = 75_000;

const send = (
  {lichessRequests, lichess, token, friend, isListed, side, clock}: Asked, tell: (news: ChallengeNews) => void
): () => void => {
  const challenged = store<Challenged, ChallengedChange>({slice: {initial, reduce}});
  const connection = new AbortController();

  const letsGo = (): void => {
    challenged.dispatch(challengedChange.over());
    connection.abort();
  };

  const ends = (news: ChallengeNews): void => {
    if (challenged.state.isOver) return;
    letsGo();
    tell(news);
  };

  // Lichess makes the challenge only once its answer starts, so one never answered was never sent
  const waitsForTheAnswer = (): void => {
    setTimeout(() => {
      if (not(challenged.state.isAnswered)) connection.abort();
    }, patience.whenStaying);
  };

  const isAnswered = (): void => challenged.dispatch(challengedChange.answered());

  const hears = (line: string): void => {
    if (challenged.state.isOver) return;
    keptJson.readBy(sent)(line).map(({id}) => {
      challenged.dispatch(challengedChange.sent(id));
      tell({type: 'waiting', id});
    });
    challenged.state.id.and(keptJson.readBy(answered)(line))
      .map(([id, {done}]) => ends(done === 'accepted' ? {type: done, id} : {type: done}));
  };

  const isNotSent = (why: WhyNotSent): void => ends({type: 'notSent', why});

  // Lichess refuses a name nobody has and a friend who takes no challenges with the same 400
  const looksThePlayerUp = (): void => {
    lichessRequests.ask(() => http.get<unknown>(
      `${lichess}/api/user/${encodeURIComponent(friend)}`, {signal: patience.runsOutOnLeaving(patience.whenStaying, connection.signal)}
    ))
      .onSuccess(() => isNotSent('refused'))
      .onFailure(error => isNotSent(maybe(notLookedUp[error]).orElse('silent')));
  };

  const isTurnedDown = (error: HTTPError): void => error === HTTPError.BAD_REQUEST && not(isListed)
    ? looksThePlayerUp()
    : isNotSent(maybe(reasons[error]).orElse('refused'));

  const loses = (): void => ends({type: 'lost'});

  lichessRequests.ask(() => {
    waitsForTheAnswer();
    const {signal, heard} = patience.runsOutInSilence(silenceInMilliseconds, connection.signal);
    return http.postFormForLines(
      `${lichess}/api/challenge/${encodeURIComponent(friend)}`,
      {rated: 'false', color: side, keepAliveStream: 'true', ...lichessClock.fields(clock)},
      {...bearing(token), signal}
    ).map(read => ({read, heard}));
  })
    .onSuccess(({read, heard}) => {
      isAnswered();
      read(line => {
        heard();
        hears(line);
      }).onSuccess(loses).onFailure(loses);
    })
    .onFailure(error => {
      isAnswered();
      isTurnedDown(error);
    });

  return letsGo;
};

export const challenge = {send};
