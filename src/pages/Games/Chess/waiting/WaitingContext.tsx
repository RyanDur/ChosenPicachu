import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useNavigate} from 'react-router';
import {has} from '@ryandur/sand';
import {useCarriedAddress} from '@navigation/search-params';
import {chessPlaces} from '../chessPlaces';
import {IncomingChallenge, usePlayer} from '../lichess';
import {TheWaiting} from './theWaiting';
import {waiting} from './waiting';

export const WaitingContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, hearsChallenges, acceptsChallenge} = usePlayer();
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

  const accepts = (challenge: IncomingChallenge): void => {
    if (waiting.isAsking(held, challenge.id)) return;
    dispatch(waiting.asked(player, challenge));
    acceptsChallenge(challenge.id)
      .onSuccess(() => dispatch(waiting.accepted(player, challenge)))
      .onFailure(why => dispatch(waiting.notAnswered(player, challenge, why)));
  };

  return <TheWaiting.Provider value={{held, accepts}}>{children}</TheWaiting.Provider>;
};
