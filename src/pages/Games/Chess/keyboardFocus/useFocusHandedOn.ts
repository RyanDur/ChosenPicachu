import {useEffect, useEffectEvent} from 'react';
import {HeldFocus, useHeldFocus} from './useHeldFocus';

export const useFocusHandedOn = (to: () => void): Pick<HeldFocus, 'holds' | 'watched'> => {
  const {held, holds, watched} = useHeldFocus();
  const handsOn = useEffectEvent((): void => {
    if (held) to();
  });

  useEffect(() => () => handsOn(), []);

  return {holds, watched};
};
