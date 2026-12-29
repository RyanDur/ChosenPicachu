import {ActionDispatch, createContext} from 'react';
import {Leaving, LeavingChange, leavings} from './leavings';

type HeldLeaving = {
  readonly leaving: Leaving;
  readonly dispatch: ActionDispatch<[LeavingChange]>;
};

export const LeavingContext = createContext<HeldLeaving>({leaving: leavings.initial, dispatch: () => undefined});
