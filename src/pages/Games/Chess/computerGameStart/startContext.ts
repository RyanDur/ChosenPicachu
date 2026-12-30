import {ActionDispatch, createContext} from 'react';
import {Start, StartChange, starts} from './starts';

type HeldStart = {
  readonly start: Start;
  readonly dispatch: ActionDispatch<[StartChange]>;
};

export const StartContext = createContext<HeldStart>({start: starts.initial, dispatch: () => undefined});
