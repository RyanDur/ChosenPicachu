import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {useGameActs, usePlayer} from '@components/lichess';
import {missingGamesReasons} from '@components/lichess/listedGames';
import {usePageTime} from '@page/pageTime';
import {stoppableRequest} from '../stoppableRequest';
import {onlineGames, OnlineGamesChange} from './onlineGames';
import {OnlineGamesContext} from './onlineGamesContext';

export const OnlineGamesProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs} = usePlayer();
  const {listsGames} = useGameActs();
  const hydrated = useHydration();
  const time = usePageTime();
  const player = signedInAs().orElse(undefined);
  const [online, dispatch] = useReducer(onlineGames.reduce, player, onlineGames.initial);
  const asksFor = (signedIn: string, leaving: AbortSignal): void => {
    const hears = (change: OnlineGamesChange): void => {
      if (not(leaving.aborted)) dispatch(change);
    };
    hears(onlineGames.asked({player: signedIn}));
    if (not(hydrated)) return;
    const askedAt = time.now();
    listsGames(leaving)
      .onSuccess(games => hears(onlineGames.listed({player: signedIn, games, askedAt})))
      .onFailure(reason => {
        missingGamesReasons[reason].map(why => hears(onlineGames.notListed({player: signedIn, why})));
      });
  };
  const asks = useEffectEvent((leaving: AbortSignal): void =>
    maybe(player).either(signedIn => asksFor(signedIn, leaving), () => dispatch(onlineGames.playerGone())));
  useEffect(() => stoppableRequest.untilLeaving(asks), [player, hydrated]);
  return <OnlineGamesContext.Provider value={onlineGames.about(online, player)}>
    {children}
  </OnlineGamesContext.Provider>;
};
