import {FC, PropsWithChildren, useEffect, useEffectEvent, useState} from 'react';
import {has, not} from '@ryandur/sand';
import {usePlayer} from '../lichess';
import {OnlineGames, onlineGames} from './onlineGames';
import {TheOnlineGames} from './theOnlineGames';

const askedUntilLeaving = (asks: (leaving: AbortSignal) => void): () => void => {
  const leaving = new AbortController();
  asks(leaving.signal);
  return () => leaving.abort();
};

export const OnlineGamesContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, listsGames} = usePlayer();
  const player = signedInAs().orElse('');
  const [lastHeard, setLastHeard] = useState(() => onlineGames.asking(player));
  const asks = useEffectEvent((leaving: AbortSignal): void => {
    const hears = (heard: OnlineGames): void => {
      if (not(leaving.aborted)) setLastHeard(heard);
    };
    listsGames(leaving)
      .onSuccess(games => hears(onlineGames.listed(player, games)))
      .onFailure(why => {
        if (why !== 'signedOut' && why !== 'signInEnded') hears(onlineGames.notListed(player, why));
      });
  });
  useEffect(() => has(player) ? askedUntilLeaving(asks) : undefined, [player]);
  return <TheOnlineGames.Provider value={lastHeard.player === player ? lastHeard : onlineGames.asking(player)}>
    {children}
  </TheOnlineGames.Provider>;
};
