import {FC, PropsWithChildren, useReducer} from 'react';
import {deskCopy} from './deskCopy';
import {deskCopying} from './deskCopying';

export const DeskCopyProvider: FC<PropsWithChildren> = ({children}) =>
  <deskCopying.Provider value={useReducer(deskCopy.reduce, deskCopy.unasked)}>{children}</deskCopying.Provider>;
