import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import type {Collections} from '@components/museums/collections';
import {museums} from '@components/museums/museums';
import {availability} from './availability';
import {MuseumsAvailabilityContext} from './museumsAvailabilityContext';

type Props = PropsWithChildren<{
  readonly collections: Collections;
  readonly wallWorkCount: number;
}>;

export const MuseumsAvailabilityProvider: FC<Props> = ({collections, wallWorkCount, children}) => {
  const [known, dispatch] = useReducer(availability.reduce, availability.initial);

  useEffect(() => {
    const asked = museums.all.map(({museum}) => collections.availabilityOf({museum, wallWorkCount})
      .onComplete(answer => dispatch(availability.answered({museum, availability: answer.orElse('closed')}))));
    return () => asked.forEach(asked => asked.cancel());
  }, [collections, wallWorkCount]);

  return <MuseumsAvailabilityContext.Provider value={known}>{children}</MuseumsAvailabilityContext.Provider>;
};
