import {ActionDispatch, createContext} from 'react';
import {Removal, RemovalChange, removals} from './removals';

type HeldRemoval = {
  readonly removal: Removal;
  readonly dispatch: ActionDispatch<[RemovalChange]>;
};

export const RemovalContext = createContext<HeldRemoval>({removal: removals.initial, dispatch: () => undefined});
