import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {collections} from '@components/museums/collections';
import {museums} from '@components/museums/museums';
import {availability} from './availability';
import {MuseumsAvailabilityContext} from './museumsAvailabilityContext';

type Props = PropsWithChildren<{readonly wallWorkCount: number}>;

export const MuseumsAvailabilityProvider: FC<Props> = ({wallWorkCount, children}) => {
  const [known, dispatch] = useReducer(availability.reduce, availability.initial);

  useEffect(() => {
    const asked = museums.all.map(({museum}) => collections.whetherOpen({museum, wallWorkCount})
      .onComplete(answer => dispatch(availability.answered({museum, availability: answer.orElse('closed')}))));
    return () => asked.forEach(asked => asked.cancel());
  }, [wallWorkCount]);

  return <MuseumsAvailabilityContext.Provider value={known}>{children}</MuseumsAvailabilityContext.Provider>;
};
