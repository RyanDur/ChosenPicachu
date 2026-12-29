import {FC, PropsWithChildren, useReducer} from 'react';
import {deskCopy} from './deskCopy';
import {DeskCopyContext} from './deskCopyContext';

export const DeskCopyProvider: FC<PropsWithChildren> = ({children}) =>
  <DeskCopyContext.Provider value={useReducer(deskCopy.reduce, deskCopy.unasked)}>{children}</DeskCopyContext.Provider>;
