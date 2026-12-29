import {ActionDispatch, createContext} from 'react';
import {Removal, RemovalChange, removals} from './removals';

type TheRemoval = {
  readonly removal: Removal;
  readonly dispatch: ActionDispatch<[RemovalChange]>;
};

export const TheRemoval = createContext<TheRemoval>({removal: removals.initial, dispatch: () => undefined});
