import {ActionDispatch, createContext} from 'react';
import {Leaving, LeavingChange, leavings} from './leavings';

type TheLeaving = {
  readonly leaving: Leaving;
  readonly dispatch: ActionDispatch<[LeavingChange]>;
};

export const TheLeaving = createContext<TheLeaving>({leaving: leavings.initial, dispatch: () => undefined});
