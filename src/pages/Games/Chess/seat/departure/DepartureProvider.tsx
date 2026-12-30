import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {departures} from './departures';
import {DepartureContext} from './departureContext';

export const DepartureProvider: FC<PropsWithChildren> = ({children}) => {
  const [departure, dispatch] = useReducer(departures.reduce, departures.initial);
  const heldDeparture = useMemo(() => ({departure, dispatch}), [departure]);
  return <DepartureContext.Provider value={heldDeparture}>{children}</DepartureContext.Provider>;
};
