import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {reducers, store} from '@components/store';
import {bodyLines, http, HTTPError, jsonText} from '@transport';
import {Clock} from '@components/chess/clock';
import {Side} from '@components/chess';
import {bearing} from '../bearing';
import {ChallengeProgressChange, challengeProgressChange} from './challengeProgressChange';
import {lichessClock} from '../clocks';
import {StartFailure} from '../onlineGame';
import {patience, Requests} from '../requestQueue';

type Waiting = {readonly type: 'waiting'; readonly id: string};

type Accepted = {readonly type: 'accepted'; readonly id: string};

type Ended = {readonly type: 'declined' | 'canceled' | 'lost'};

export type ChallengeFailure = StartFailure | 'noSuchPlayer';

type NotSent = {readonly type: 'notSent'; readonly why: ChallengeFailure};

export type ChallengeNews = Waiting | Accepted | Ended | NotSent;

type ChallengeRequest = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
  readonly friend: string;
  readonly isListed: boolean;
  readonly side: Side;
  readonly clock?: Clock;
};

type ChallengeProgress = {readonly id: Maybe<string>; readonly isAnswered: boolean; readonly isOver: boolean};

const initial: ChallengeProgress = {id: nothing(), isAnswered: false, isOver: false};

const reduce = reducers.from<ChallengeProgress, ChallengeProgressChange>({
  sent: (progress, {id}): ChallengeProgress => ({...progress, id: some(id)}),
  answered: (progress): ChallengeProgress => ({...progress, isAnswered: true}),
  ended: (progress): ChallengeProgress => ({...progress, isOver: true})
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
  {lichessRequests, lichess, token, friend, isListed, side, clock}: ChallengeRequest,
  tell: (news: ChallengeNews) => void
): () => void => {
  const progress = store<ChallengeProgress, ChallengeProgressChange>({slice: {initial, reduce}});
  const connection = new AbortController();

  const letsGo = (): void => {
    progress.dispatch(challengeProgressChange.ended());
    connection.abort();
  };

  const ends = (news: ChallengeNews): void => {
    if (progress.state.isOver) return;
    letsGo();
    tell(news);
  };

  // Lichess makes the challenge only once its answer starts, so one never answered was never sent
  const waitsForTheAnswer = (): void => {
    setTimeout(() => {
      if (not(progress.state.isAnswered)) connection.abort();
    }, patience.whenStaying);
  };

  const isAnswered = (): void => progress.dispatch(challengeProgressChange.answered());

  const hears = (line: string): void => {
    jsonText.readBy(sent)(line).map(({id}) => {
      progress.dispatch(challengeProgressChange.sent({id}));
      tell({type: 'waiting', id});
    });
    progress.state.id.and(jsonText.readBy(answered)(line))
      .map(([id, {done}]) => ends(done === 'accepted' ? {type: done, id} : {type: done}));
  };

  const isNotSent = (why: ChallengeFailure): void => ends({type: 'notSent', why});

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
    const {signal, whileListening} = patience.runsOutInSilence(silenceInMilliseconds, connection.signal);
    return http.postFormForBody(
      `${lichess}/api/challenge/${encodeURIComponent(friend)}`,
      {rated: 'false', color: side, keepAliveStream: 'true', ...lichessClock.fields(clock)},
      {...bearing(token), signal}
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
