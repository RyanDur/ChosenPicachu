import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useNavigate} from 'react-router';
import {has, Result} from '@ryandur/sand';
import {useCarriedAddress} from '@navigation/searchParams';
import {useChallengeActs, usePlayer} from '@components/lichess';
import {DeclineReason, IncomingChallenge, AnswerFailure} from '@components/lichess/challenges';
import {chessPlaces} from '../chessAddress';
import {ChallengeInboxContext} from './challengeInboxContext';
import {Answer, challengeInbox, ChallengeInboxChange} from './challengeInbox';

type AnswerSender = () => Result.Async<void, AnswerFailure>;

export const ChallengeInboxProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs} = usePlayer();
  const {hearsChallenges, acceptsChallenge, declinesChallenge} = useChallengeActs();
  const player = signedInAs().orElse(undefined);
  const [heard, dispatch] = useReducer(challengeInbox.reduce, player, challengeInbox.initial);
  const held = challengeInbox.about(heard, player);
  const carried = useCarriedAddress().without(chessPlaces.namesDroppedAtBoard);
  const navigate = useNavigate();

  const hears = useEffectEvent(() => hearsChallenges(news => dispatch(challengeInbox.told({player, news}))));

  const goesToGame = useEffectEvent((id: string): void => {
    void navigate(carried.toward(chessPlaces.toGame(id)).address);
  });

  useEffect(() => has(player) ? hears() : undefined, [player]);

  useEffect(() => () => dispatch(challengeInbox.playerForgotten({player})), [player]);

  useEffect(() => {
    if (has(held.opened)) goesToGame(held.opened);
  }, [held.opened]);

  const asks = (
    challenge: IncomingChallenge, answer: Answer, sends: AnswerSender, takenChange: ChallengeInboxChange
  ): void => {
    if (challengeInbox.isAsking(held, challenge.id)) return;
    dispatch(challengeInbox.asked({player, challenge, answer}));
    sends()
      .onSuccess(() => dispatch(takenChange))
      .onFailure(why => dispatch(challengeInbox.notAnswered({player, challenge, why})));
  };

  const accepts = (challenge: IncomingChallenge): void => challengeInbox.waitsOnAccept(held)
    ? undefined
    : asks(challenge, 'accept', () => acceptsChallenge(challenge.id), challengeInbox.accepted({player, challenge}));

  const declines = (challenge: IncomingChallenge, reason?: DeclineReason): void =>
    asks(challenge, 'decline', () => declinesChallenge(challenge.id, reason),
      challengeInbox.declined({player, challenge, reason}));

  return <ChallengeInboxContext.Provider value={{held, accepts, declines}}>{children}</ChallengeInboxContext.Provider>;
};
