import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {collections} from '@pages/Gallery/museums/collections';
import {museums} from '@pages/Gallery/museums/museums';
import {availability} from './availability';
import {MuseumsAvailabilityContext} from './museumsAvailabilityContext';

type Props = PropsWithChildren<{readonly worksOnAWall: number}>;

export const MuseumsAvailabilityProvider: FC<Props> = ({worksOnAWall, children}) => {
  const [known, dispatch] = useReducer(availability.reduce, availability.initial);

  useEffect(() => {
    const asked = museums.all.map(({museum}) => collections.whetherOpen(museum, worksOnAWall)
      .onComplete(answer => dispatch(availability.answered({museum, availability: answer.orElse('closed')}))));
    return () => asked.forEach(asked => asked.cancel());
  }, [worksOnAWall]);

  return <MuseumsAvailabilityContext.Provider value={known}>{children}</MuseumsAvailabilityContext.Provider>;
};
