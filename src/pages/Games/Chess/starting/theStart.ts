import {ActionDispatch, createContext} from 'react';
import {Start, StartChange, starts} from './starts';

type TheStart = {
  readonly start: Start;
  readonly dispatch: ActionDispatch<[StartChange]>;
};

export const TheStart = createContext<TheStart>({start: starts.initial, dispatch: () => undefined});
