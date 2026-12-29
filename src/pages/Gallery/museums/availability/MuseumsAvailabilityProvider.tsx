import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {collections} from '@pages/Gallery/museums/collections';
import {museums} from '@pages/Gallery/museums/museums';
import {availability} from './availability';
import {MuseumsAvailabilityContext} from './museumsAvailabilityContext';

export const MuseumsAvailabilityProvider: FC<PropsWithChildren<{readonly size: number}>> = ({size, children}) => {
  const [known, dispatch] = useReducer(availability.reduce, availability.initial);

  useEffect(() => {
    const asked = museums.all.map(({museum}) => collections.open(museum, size)
      .onComplete(answer => dispatch(availability.answered({museum, availability: answer.orElse('closed')}))));
    return () => asked.forEach(asked => asked.cancel());
  }, [size]);

  return <MuseumsAvailabilityContext.Provider value={known}>{children}</MuseumsAvailabilityContext.Provider>;
};
