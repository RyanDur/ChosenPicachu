import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {has} from '@ryandur/sand';
import {usePlayer} from '../lichess';
import {TheWaiting} from './theWaiting';
import {waiting} from './waiting';

export const WaitingContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, hearsChallenges} = usePlayer();
  const player = signedInAs().orElse('');
  const [held, dispatch] = useReducer(waiting.reduce, player, waiting.initial);

  const hears = useEffectEvent(() => hearsChallenges(news => dispatch(waiting.told(player, news))));

  useEffect(() => has(player) ? hears() : undefined, [player]);

  return <TheWaiting.Provider value={waiting.about(held, player)}>{children}</TheWaiting.Provider>;
};
