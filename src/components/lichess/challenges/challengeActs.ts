import {Result} from '@ryandur/sand';
import type {Clock} from '@components/chess/clock';
import type {LichessBrowser} from '../lichessBrowser';
import type {LichessTime} from '../lichessTime';
import type {PlayerAccess} from '../playerAccess';
import type {LichessRequest} from '../playerRequest';
import type {Rest} from '../requestQueue';
import {ColorChoice, sideToPlay} from '../sideToPlay';
import {challenge, ChallengeNews} from './challenge';
import {AnswerFailure, challengeAnswers, DeclineReason} from './challengeAnswers';
import {ChallengeListNews, incomingChallenges} from './incomingChallenges';

export type ChallengeTerms = {
  readonly friend: string;
  readonly isListed: boolean;
  readonly color: ColorChoice;
  readonly clock?: Clock;
};

type HeardIn = {readonly type: 'heardIn'; readonly tab: 'this' | 'another'};

export type ChallengeStreamNews = ChallengeListNews | HeardIn;

export type ChallengeActs = {
  readonly hearsChallenges: (tell: (news: ChallengeStreamNews) => void) => () => void;
  readonly acceptsChallenge: (id: string) => Result.Async<void, AnswerFailure>;
  readonly declinesChallenge: (id: string, reason?: DeclineReason) => Result.Async<void, AnswerFailure>;
  readonly challengesFriend: (terms: ChallengeTerms, tell: (news: ChallengeNews) => void) => () => void;
};

type ChallengeNeeds = LichessRequest & {
  readonly access: Pick<PlayerAccess, 'sends' | 'follows' | 'whileSignedIn'>;
  readonly crypto: LichessBrowser['crypto'];
  readonly rest: Rest;
  readonly after: LichessTime['after'];
};

export const challengeActs = ({access, crypto, rest, after, ...request}: ChallengeNeeds): ChallengeActs => ({
  hearsChallenges: tell => access.follows<ChallengeListNews>({
    turnOf: ({name}) => `chess-challenges:${name.toLowerCase()}`,
    inTab: tab => tell({type: 'heardIn', tab}),
    listens: ({token, name}, hears) => incomingChallenges.listen({
      lichess: request.lichess, token, player: name, rest, timeouts: request.timeouts, after
    }, hears),
    isLast: ({type}) => type === 'signInEnded',
    tell
  }),
  acceptsChallenge: id => access.sends<void, AnswerFailure>(({token}) =>
    challengeAnswers.accept({id, ...request, token})),
  declinesChallenge: (id, reason) => access.sends<void, AnswerFailure>(({token}) =>
    challengeAnswers.decline({id, reason, ...request, token})),
  challengesFriend: ({color, ...terms}, tell) => access.whileSignedIn(({token}, refused) =>
    challenge.send({...terms, side: sideToPlay.from(color, crypto), ...request, after, token}, news => {
      if (news.type === 'notSent' && news.why === 'signInEnded') refused();
      tell(news);
    })
  ).either(letsGo => letsGo, () => {
    tell({type: 'notSent', why: 'signedOut'});
    return () => undefined;
  })
});
