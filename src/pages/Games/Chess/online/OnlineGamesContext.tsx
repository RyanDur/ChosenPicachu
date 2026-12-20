import {FC, PropsWithChildren, useEffect, useEffectEvent, useState} from 'react';
import {has} from '@ryandur/sand';
import {usePlayer} from '../lichess';
import {OnlineGames, onlineGames} from './onlineGames';
import {TheOnlineGames} from './theOnlineGames';

export const OnlineGamesContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, listsGames} = usePlayer();
  const player = signedInAs().orElse('');
  const [lastHeard, setLastHeard] = useState(() => onlineGames.asking(player));
  const asks = useEffectEvent((): void => {
    const hears = (heard: OnlineGames): void => {
      const isStillSignedIn = signedInAs().map(name => name === player).orElse(false);
      if (isStillSignedIn) setLastHeard(heard);
    };
    listsGames()
      .onSuccess(games => hears(onlineGames.listed(player, games)))
      .onFailure(why => {
        if (why !== 'signedOut' && why !== 'signInEnded') hears(onlineGames.notListed(player, why));
      });
  });
  useEffect(() => {
    if (has(player)) asks();
  }, [player]);
  return <TheOnlineGames.Provider value={lastHeard.player === player ? lastHeard : onlineGames.asking(player)}>
    {children}
  </TheOnlineGames.Provider>;
};
