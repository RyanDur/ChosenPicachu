import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useNavigate} from 'react-router';
import {has, Result} from '@ryandur/sand';
import {useCarriedAddress} from '@navigation/search-params';
import {chessPlaces} from '../chessPlaces';
import {IncomingChallenge, usePlayer, WhyNotAnswered} from '../lichess';
import {TheWaiting} from './theWaiting';
import {Answer, waiting, WaitingChange} from './waiting';

type Sends = (id: string) => Result.Async<void, WhyNotAnswered>;

export const WaitingContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, hearsChallenges, acceptsChallenge, declinesChallenge} = usePlayer();
  const player = signedInAs().orElse('');
  const [heard, dispatch] = useReducer(waiting.reduce, player, waiting.initial);
  const held = waiting.about(heard, player);
  const carried = useCarriedAddress().without(chessPlaces.leftAtTheBoard);
  const navigate = useNavigate();

  const hears = useEffectEvent(() => hearsChallenges(news => dispatch(waiting.told(player, news))));

  const goesToTheGame = useEffectEvent((id: string): void => {
    void navigate(carried.toward(chessPlaces.toGame(id)).address);
  });

  useEffect(() => has(player) ? hears() : undefined, [player]);

  useEffect(() => {
    if (has(held.opened)) goesToTheGame(held.opened);
  }, [held.opened]);

  const asks = (challenge: IncomingChallenge, answer: Answer, sends: Sends, whenTaken: WaitingChange): void => {
    if (waiting.isAsking(held, challenge.id)) return;
    dispatch(waiting.asked(player, challenge, answer));
    sends(challenge.id)
      .onSuccess(() => dispatch(whenTaken))
      .onFailure(why => dispatch(waiting.notAnswered(player, challenge, why)));
  };

  const accepts = (challenge: IncomingChallenge): void =>
    asks(challenge, 'accept', acceptsChallenge, waiting.accepted(player, challenge));

  const declines = (challenge: IncomingChallenge): void =>
    asks(challenge, 'decline', declinesChallenge, waiting.declined(player, challenge));

  return <TheWaiting.Provider value={{held, accepts, declines}}>{children}</TheWaiting.Provider>;
};
