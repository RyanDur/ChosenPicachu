import {ActionDispatch, createContext} from 'react';
import {Copying, CopyingChange, copyings} from './copyings';

type TheCopying = {
  readonly copying: Copying;
  readonly dispatch: ActionDispatch<[CopyingChange]>;
};

export const TheCopying = createContext<TheCopying>({copying: copyings.initial(''), dispatch: () => undefined});
