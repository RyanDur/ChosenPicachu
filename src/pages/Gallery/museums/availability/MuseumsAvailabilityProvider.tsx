import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {art} from '@pages/Gallery/museums/art';
import {museums} from '@pages/Gallery/museums/museums';
import {availability} from './availability';
import {MuseumsAvailabilityContext} from './museumsAvailabilityContext';

export const MuseumsAvailabilityProvider: FC<PropsWithChildren<{readonly size: number}>> = ({size, children}) => {
  const [known, dispatch] = useReducer(availability.reduce, availability.initial);

  useEffect(() => {
    const asked = museums.all.map(({param}) => art.open(param, size)
      .onComplete(answer => dispatch(availability.answered({museum: param, availability: answer.orElse('closed')}))));
    return () => asked.forEach(asked => asked.cancel());
  }, [size]);

  return <MuseumsAvailabilityContext.Provider value={known}>{children}</MuseumsAvailabilityContext.Provider>;
};
