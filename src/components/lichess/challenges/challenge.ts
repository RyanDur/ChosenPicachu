import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {reducers, store} from '@components/store';
import {bodyLines, http, HTTPError, jsonText} from '@transport';
import {Clock} from '@components/chess/clock';
import {Side} from '@components/chess/pieces';
import type {LichessTime} from '../lichessTime';
import {tokenHeader} from '../tokenHeader';
import {ChallengeAttemptChange, challengeAttemptChange} from './challengeAttemptChange';
import {lichessClock} from '../clocks';
import {StartFailure} from '../onlineGame';
import {PlayerRequest} from '../playerRequest';
import {waitLengths} from '../requestQueue';

type Waiting = {readonly type: 'waiting'; readonly id: string};

type Accepted = {readonly type: 'accepted'; readonly id: string};

type Ended = {readonly type: 'declined' | 'canceled' | 'lost'};

export type ChallengeFailure = StartFailure | 'noSuchPlayer';

type NotSent = {readonly type: 'notSent'; readonly why: ChallengeFailure};

export type ChallengeNews = Waiting | Accepted | Ended | NotSent;

type ChallengeAttemptRequest = PlayerRequest & {
  readonly after: LichessTime['after'];
  readonly friend: string;
  readonly isListed: boolean;
  readonly side: Side;
  readonly clock?: Clock;
};

type ChallengeAttempt = {readonly id: Maybe<string>; readonly isAnswered: boolean; readonly isOver: boolean};

const initial: ChallengeAttempt = {id: nothing(), isAnswered: false, isOver: false};

const reduce = reducers.from<ChallengeAttempt, ChallengeAttemptChange>({
  identified: (attempt, {id}): ChallengeAttempt => ({...attempt, id: some(id)}),
  answered: (attempt): ChallengeAttempt => ({...attempt, isAnswered: true}),
  ended: (attempt): ChallengeAttempt => ({...attempt, isOver: true})
});

const sent = schema.object({required: {id: schema.string}});

const answered = schema.object({required: {done: schema.literalUnion('accepted', 'declined', 'canceled')}});

const reasons: Partial<Record<HTTPError, ChallengeFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent',
  [HTTPError.SERVER_ERROR]: 'silent',
  [HTTPError.FORBIDDEN]: 'silent',
  [HTTPError.UNKNOWN]: 'silent',
  [HTTPError.NOT_FOUND]: 'noSuchPlayer'
};

const notLookedUp: Partial<Record<HTTPError, ChallengeFailure>> = {
  [HTTPError.NOT_FOUND]: 'noSuchPlayer',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy'
};

// Lichess sends an empty line after 50 seconds with nothing to say (ndJson.addKeepAlive, in lila's ResponseWriter),
// and Play closes a line idle for 75 seconds
const silenceInMilliseconds = 75_000;

const send = (
  {lichessRequests, timeouts, after, lichess, token, friend, isListed, side, clock}: ChallengeAttemptRequest,
  tell: (news: ChallengeNews) => void
): () => void => {
  const attempt = store<ChallengeAttempt, ChallengeAttemptChange>({slice: {initial, reduce}});
  const connection = new AbortController();

  const letsGo = (): void => {
    attempt.dispatch(challengeAttemptChange.ended());
    connection.abort();
  };

  const ends = (news: ChallengeNews): void => {
    if (attempt.state.isOver) return;
    letsGo();
    tell(news);
  };

  // Lichess makes the challenge only once its answer starts, so one never answered was never sent
  const waitsForAnswer = (): void => {
    after(waitLengths.answerMilliseconds, () => {
      if (not(attempt.state.isAnswered)) connection.abort();
    });
  };

  const isAnswered = (): void => attempt.dispatch(challengeAttemptChange.answered());

  const hears = (line: string): void => {
    jsonText.readBy(sent)(line).map(({id}) => {
      attempt.dispatch(challengeAttemptChange.identified({id}));
      tell({type: 'waiting', id});
    });
    attempt.state.id.and(jsonText.readBy(answered)(line))
      .map(([id, {done}]) => ends(done === 'accepted' ? {type: done, id} : {type: done}));
  };

  const isNotSent = (why: ChallengeFailure): void => ends({type: 'notSent', why});

  // Lichess refuses a name nobody has and a friend who takes no challenges with the same 400
  const looksUpPlayer = (): void => {
    lichessRequests.ask(() => http.get<unknown>(
      `${lichess}/api/user/${encodeURIComponent(friend)}`,
      {signal: timeouts.signalAfter(waitLengths.answerMilliseconds, connection.signal)}
    ))
      .onSuccess(() => isNotSent('refused'))
      .onFailure(error => isNotSent(maybe(notLookedUp[error]).orElse('silent')));
  };

  const isTurnedDown = (error: HTTPError): void => error === HTTPError.BAD_REQUEST && not(isListed)
    ? looksUpPlayer()
    : isNotSent(maybe(reasons[error]).orElse('refused'));

  const loses = (): void => ends({type: 'lost'});

  lichessRequests.ask(() => {
    waitsForAnswer();
    const {signal, whileListening} = timeouts.signalAfterSilence(silenceInMilliseconds, connection.signal);
    return http.postFormForBody(
      `${lichess}/api/challenge/${encodeURIComponent(friend)}`,
      {rated: 'false', color: side, keepAliveStream: 'true', ...lichessClock.fields(clock)},
      {headers: tokenHeader.with(token), signal}
    ).map(body => ({body, whileListening}));
  })
    .onSuccess(({body, whileListening}) => {
      isAnswered();
      bodyLines.each(whileListening(hears))(body).onSuccess(loses).onFailure(loses);
    })
    .onFailure(error => {
      isAnswered();
      isTurnedDown(error);
    });

  return letsGo;
};

export const challenge = {send};
