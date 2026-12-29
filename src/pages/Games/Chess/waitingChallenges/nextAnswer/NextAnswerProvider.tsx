import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {maybe} from '@ryandur/sand';
import {usePlaceForTheFocus} from '../../usePlaceForTheFocus';
import {focusLeftFrom} from './focusLeftFrom';
import {NextAnswerContext} from './nextAnswerContext';
import {useWaiting} from '../useWaiting';

export const NextAnswerProvider: FC<PropsWithChildren> = ({children}) => {
  const {held: {challenges}} = useWaiting();
  const playHeading = usePlaceForTheFocus();
  const [{leftFrom}, dispatch] = useReducer(focusLeftFrom.reduce, focusLeftFrom.initial);
  const next = maybe(leftFrom).mBind(at => maybe(challenges[Math.min(at, challenges.length - 1)]));

  const goesOn = useEffectEvent((): void => {
    if (next.isNothing) playHeading.takesTheFocus();
    dispatch(focusLeftFrom.given());
  });

  useEffect(() => {
    maybe(leftFrom).map(goesOn);
  }, [leftFrom]);

  return <NextAnswerContext.Provider value={{
    isOn: challengeId => next.map(({id}) => id === challengeId).orElse(false),
    goesOnFrom: from => dispatch(focusLeftFrom.handedOn({from})),
    keepsThePlayHeading: playHeading.keeps
  }}>{children}</NextAnswerContext.Provider>;
};
