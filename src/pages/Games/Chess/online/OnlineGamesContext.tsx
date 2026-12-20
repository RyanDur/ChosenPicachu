import {FC, PropsWithChildren, useEffect, useEffectEvent, useState} from 'react';
import {has} from '@ryandur/sand';
import {usePlayer} from '../lichess';
import {onlineGames} from './onlineGames';
import {TheOnlineGames} from './theOnlineGames';

export const OnlineGamesContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, listsGames} = usePlayer();
  const player = signedInAs().orElse('');
  const [lastHeard, setLastHeard] = useState(() => onlineGames.asking(player));
  const asks = useEffectEvent((): void => {
    listsGames()
      .onSuccess(games => setLastHeard(onlineGames.listed(player, games)))
      .onFailure(why => {
        if (why !== 'signedOut' && why !== 'signInEnded') setLastHeard(onlineGames.notListed(player, why));
      });
  });
  useEffect(() => {
    if (has(player)) asks();
  }, [player]);
  return <TheOnlineGames.Provider value={lastHeard.player === player ? lastHeard : onlineGames.asking(player)}>
    {children}
  </TheOnlineGames.Provider>;
};
