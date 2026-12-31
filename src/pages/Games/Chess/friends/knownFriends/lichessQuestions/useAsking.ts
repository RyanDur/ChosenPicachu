import {useEffect, useEffectEvent} from 'react';
import {has, not} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {stoppableRequest} from '../../../stoppableRequest';
import type {FriendsChange} from '../friendBook';

export type Teller = (change: FriendsChange) => void;

type Asking = {
  readonly question: string;
  readonly tells: Teller;
  readonly asks: (hears: Teller, leaving: AbortSignal) => void;
};

export const useAsking = ({question, tells, asks}: Asking): void => {
  const player = usePlayer().signedInAs().orElse(undefined);
  const asksUntilLeaving = useEffectEvent((leaving: AbortSignal): void => asks(change => {
    if (not(leaving.aborted)) tells(change);
  }, leaving));
  useEffect(
    () => has(question) ? stoppableRequest.untilLeaving(asksUntilLeaving) : undefined,
    [player, question]
  );
};
