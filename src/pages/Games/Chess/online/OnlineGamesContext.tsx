import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {has, Maybe, not, nothing, some} from '@ryandur/sand';
import {usePlayer, WhyNotListed} from '../lichess';
import {onlineGames, OnlineGamesChange, WhyMissing} from './onlineGames';
import {TheOnlineGames} from './theOnlineGames';

const gamesMissingFor: Record<WhyNotListed, Maybe<WhyMissing>> = {
  signedOut: nothing(),
  signInEnded: nothing(),
  busy: some<WhyMissing>('busy'),
  silent: some<WhyMissing>('silent')
};

const askedUntilLeaving = (asks: (leaving: AbortSignal) => void): () => void => {
  const leaving = new AbortController();
  asks(leaving.signal);
  return () => leaving.abort();
};

export const OnlineGamesContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, listsGames} = usePlayer();
  const player = signedInAs().orElse('');
  const [online, dispatch] = useReducer(onlineGames.reduce, onlineGames.asking(player));
  const asks = useEffectEvent((leaving: AbortSignal): void => {
    const hears = (change: OnlineGamesChange): void => {
      if (not(leaving.aborted)) dispatch(change);
    };
    hears(onlineGames.asked(player));
    if (not(has(player))) return;
    const askedAt = Date.now();
    listsGames(leaving)
      .onSuccess(games => hears(onlineGames.listed(player, games, askedAt)))
      .onFailure(reason => {
        gamesMissingFor[reason].map(why => hears(onlineGames.notListed(player, why)));
      });
  });
  useEffect(() => askedUntilLeaving(asks), [player]);
  return <TheOnlineGames.Provider value={onlineGames.about(online, player)}>{children}</TheOnlineGames.Provider>;
};
