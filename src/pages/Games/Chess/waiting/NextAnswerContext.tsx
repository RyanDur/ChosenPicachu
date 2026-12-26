import {FC, PropsWithChildren, useEffect, useEffectEvent, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {usePlaceForTheFocus} from '../usePlaceForTheFocus';
import {TheNextAnswer} from './theNextAnswer';
import {useWaiting} from './useWaiting';

export const NextAnswerContext: FC<PropsWithChildren> = ({children}) => {
  const {held: {challenges}} = useWaiting();
  const playHeading = usePlaceForTheFocus();
  const [leftFrom, setLeftFrom] = useState<number>();
  const next = maybe(leftFrom).mBind(at => maybe(challenges[Math.min(at, challenges.length - 1)]));

  const goesOn = useEffectEvent((): void => {
    if (next.isNothing) playHeading.takesTheFocus();
    setLeftFrom(undefined);
  });

  useEffect(() => {
    maybe(leftFrom).map(goesOn);
  }, [leftFrom]);

  return <TheNextAnswer.Provider value={{
    isOn: challengeId => next.map(({id}) => id === challengeId).orElse(false),
    goesOnFrom: setLeftFrom,
    keepsThePlayHeading: playHeading.keeps
  }}>{children}</TheNextAnswer.Provider>;
};
