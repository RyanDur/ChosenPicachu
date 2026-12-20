import {ActionDispatch, createContext} from 'react';
import {DeskCopy, deskCopy, DeskCopyChange} from './deskCopy';

export const deskCopying = createContext<[DeskCopy, ActionDispatch<[DeskCopyChange]>]>(
  [deskCopy.unasked, () => undefined]);
