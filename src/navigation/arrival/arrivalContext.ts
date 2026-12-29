import {createContext} from 'react';
import {Arrival} from './arrival';

export const ArrivalContext = createContext<Arrival>({
  follow: () => () => undefined,
  drawn: () => undefined
});
