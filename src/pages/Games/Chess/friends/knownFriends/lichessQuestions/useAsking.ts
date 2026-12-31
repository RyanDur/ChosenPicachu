import {useEffect, useEffectEvent} from 'react';
import {maybe, Maybe, not} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {stoppableRequest} from '../../../stoppableRequest';
import type {FriendsChange} from '../friendBook';

export type Teller = (change: FriendsChange) => void;

type Asking = {
  readonly question: Maybe<string>;
  readonly tells: Teller;
  readonly asks: (hears: Teller, leaving: AbortSignal, question: string) => void;
};

export const useAsking = ({question, tells, asks}: Asking): void => {
  const player = usePlayer().signedInAs().orElse(undefined);
  const asked = question.orElse(undefined);
  const asksUntilLeaving = useEffectEvent((leaving: AbortSignal, question: string): void => asks(change => {
    if (not(leaving.aborted)) tells(change);
  }, leaving, question));
  useEffect(
    () => maybe(asked)
      .map(question => stoppableRequest.untilLeaving(leaving => asksUntilLeaving(leaving, question)))
      .orElse(undefined),
    [player, asked]
  );
};
