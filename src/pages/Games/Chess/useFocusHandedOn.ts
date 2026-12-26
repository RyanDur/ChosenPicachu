import {useEffect, useEffectEvent} from 'react';
import {HeldFocus, useHeldFocus} from './lichess';

export const useFocusHandedOn = (to: () => void): Pick<HeldFocus, 'holds' | 'watched'> => {
  const {held, holds, watched} = useHeldFocus();
  const handsOn = useEffectEvent((): void => {
    if (held) to();
  });

  useEffect(() => () => handsOn(), []);

  return {holds, watched};
};
