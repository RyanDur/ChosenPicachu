import {ActionDispatch, createContext} from 'react';
import {LimitMet, LimitMetChange, limitsMet} from './limitsMet';

type TheLimitMet = {
  readonly limitMet: LimitMet;
  readonly dispatch: ActionDispatch<[LimitMetChange]>;
};

export const TheLimitMet = createContext<TheLimitMet>({limitMet: limitsMet.initial, dispatch: () => undefined});
