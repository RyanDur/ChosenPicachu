import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {has, not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {asked} from '../asked';
import {gamesMissingFor, usePlayer} from '../lichess';
import {onlineGames, OnlineGamesChange} from './onlineGames';
import {TheOnlineGames} from './theOnlineGames';

export const OnlineGamesContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, listsGames} = usePlayer();
  const hydrated = useHydrated();
  const player = signedInAs().orElse('');
  const [online, dispatch] = useReducer(onlineGames.reduce, onlineGames.asking(player));
  const asks = useEffectEvent((leaving: AbortSignal): void => {
    const hears = (change: OnlineGamesChange): void => {
      if (not(leaving.aborted)) dispatch(change);
    };
    hears(onlineGames.asked({player}));
    if (not(has(player) && hydrated)) return;
    const askedAt = Date.now();
    listsGames(leaving)
      .onSuccess(games => hears(onlineGames.listed({player, games, askedAt})))
      .onFailure(reason => {
        gamesMissingFor[reason].map(why => hears(onlineGames.notListed({player, why})));
      });
  });
  useEffect(() => asked.untilLeaving(asks), [player, hydrated]);
  return <TheOnlineGames.Provider value={onlineGames.about(online, player)}>{children}</TheOnlineGames.Provider>;
};
