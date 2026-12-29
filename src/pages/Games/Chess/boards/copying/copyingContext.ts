import {ActionDispatch, createContext} from 'react';
import {Copying, CopyingChange, copyings} from './copyings';

type HeldCopying = {
  readonly copying: Copying;
  readonly dispatch: ActionDispatch<[CopyingChange]>;
};

export const CopyingContext = createContext<HeldCopying>({copying: copyings.initial(), dispatch: () => undefined});
