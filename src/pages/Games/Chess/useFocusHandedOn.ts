import {useEffect, useEffectEvent} from 'react';
import {HeldFocus, useHeldFocus} from './lichess';

export const useFocusHandedOn = (to: () => void): HeldFocus['watched'] => {
  const {held, watched} = useHeldFocus();
  const handsOn = useEffectEvent((): void => {
    if (held) to();
  });

  useEffect(() => () => handsOn(), []);

  return watched;
};
