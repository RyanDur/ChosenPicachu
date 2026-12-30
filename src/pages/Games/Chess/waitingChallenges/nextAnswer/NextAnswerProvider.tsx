import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {maybe} from '@ryandur/sand';
import {usePlaceForTheFocus} from '../../keyboardFocus';
import {focusDeparture} from './focusDeparture';
import {NextAnswerContext} from './nextAnswerContext';
import {useChallengeInbox} from '../useChallengeInbox';

export const NextAnswerProvider: FC<PropsWithChildren> = ({children}) => {
  const {held: {challenges}} = useChallengeInbox();
  const playHeading = usePlaceForTheFocus();
  const [{leftFrom}, dispatch] = useReducer(focusDeparture.reduce, focusDeparture.initial);
  const next = maybe(leftFrom).mBind(at => maybe(challenges[Math.min(at, challenges.length - 1)]));

  const goesOn = useEffectEvent((): void => {
    if (next.isNothing) playHeading.takesTheFocus();
    dispatch(focusDeparture.given());
  });

  useEffect(() => {
    maybe(leftFrom).map(goesOn);
  }, [leftFrom]);

  return <NextAnswerContext.Provider value={{
    isOn: challengeId => next.map(({id}) => id === challengeId).orElse(false),
    goesOnFrom: from => dispatch(focusDeparture.handedOn({from})),
    keepsThePlayHeading: playHeading.keeps
  }}>{children}</NextAnswerContext.Provider>;
};
