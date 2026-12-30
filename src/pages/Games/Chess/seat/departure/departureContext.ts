import {ActionDispatch, createContext} from 'react';
import {Departure, DepartureChange, departures} from './departures';

type HeldDeparture = {
  readonly departure: Departure;
  readonly dispatch: ActionDispatch<[DepartureChange]>;
};

export const DepartureContext = createContext<HeldDeparture>({
  departure: departures.initial, dispatch: () => undefined
});
