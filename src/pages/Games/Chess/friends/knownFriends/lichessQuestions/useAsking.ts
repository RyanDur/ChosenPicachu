import {useEffect, useEffectEvent} from 'react';
import {maybe, Maybe, not} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {stoppableRequest} from '../../../stoppableRequest';
import type {FriendsChange} from '../friendBook';

export type Teller = (change: FriendsChange) => void;

type Asking = {
  readonly question: Maybe<string>;
  readonly tells: Teller;
  readonly asks: (hears: Teller, leaving: AbortSignal, asking: string) => void;
};

export const useAsking = ({question, tells, asks}: Asking): void => {
  const player = usePlayer().signedInAs().orElse(undefined);
  const asked = question.orElse(undefined);
  const asksUntilLeaving = useEffectEvent((leaving: AbortSignal, asking: string): void => asks(change => {
    if (not(leaving.aborted)) tells(change);
  }, leaving, asking));
  useEffect(
    () => maybe(asked)
      .map(asking => stoppableRequest.untilLeaving(leaving => asksUntilLeaving(leaving, asking)))
      .orElse(() => undefined),
    [player, asked]
  );
};
