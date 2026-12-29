import {createContext, Dispatch} from 'react';
import {PageNamed} from './pageNaming';

export const PageNameDispatchContext = createContext<Dispatch<PageNamed>>(() => undefined);
