import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useNavigate} from 'react-router';
import {has, Result} from '@ryandur/sand';
import {useCarriedAddress} from '@navigation/searchParams';
import {usePlayer} from '@components/lichess';
import {DeclineReason, IncomingChallenge, WhyNotAnswered} from '@components/lichess/challenges';
import {chessPlaces} from '../chessAddress';
import {WaitingContext} from './waitingContext';
import {Answer, waiting, WaitingChange} from './waiting';

type Sends = () => Result.Async<void, WhyNotAnswered>;

export const WaitingProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, hearsChallenges, acceptsChallenge, declinesChallenge} = usePlayer();
  const player = signedInAs().orElse(undefined);
  const [heard, dispatch] = useReducer(waiting.reduce, player, waiting.initial);
  const held = waiting.about(heard, player);
  const carried = useCarriedAddress().without(chessPlaces.leftAtTheBoard);
  const navigate = useNavigate();

  const hears = useEffectEvent(() => hearsChallenges(news => dispatch(waiting.told({player, news}))));

  const goesToTheGame = useEffectEvent((id: string): void => {
    void navigate(carried.toward(chessPlaces.toGame(id)).address);
  });

  useEffect(() => has(player) ? hears() : undefined, [player]);

  useEffect(() => () => dispatch(waiting.playerLeft({player})), [player]);

  useEffect(() => {
    if (has(held.opened)) goesToTheGame(held.opened);
  }, [held.opened]);

  const asks = (challenge: IncomingChallenge, answer: Answer, sends: Sends, whenTaken: WaitingChange): void => {
    if (waiting.isAsking(held, challenge.id)) return;
    dispatch(waiting.asked({player, challenge, answer}));
    sends()
      .onSuccess(() => dispatch(whenTaken))
      .onFailure(why => dispatch(waiting.notAnswered({player, challenge, why})));
  };

  const accepts = (challenge: IncomingChallenge): void => waiting.waitsOnAnAccept(held)
    ? undefined
    : asks(challenge, 'accept', () => acceptsChallenge(challenge.id), waiting.accepted({player, challenge}));

  const declines = (challenge: IncomingChallenge, reason?: DeclineReason): void =>
    asks(challenge, 'decline', () => declinesChallenge(challenge.id, reason),
      waiting.declined({player, challenge, reason}));

  return <WaitingContext.Provider value={{held, accepts, declines}}>{children}</WaitingContext.Provider>;
};
