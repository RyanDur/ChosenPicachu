import {createContext} from 'react';
import {pageNaming} from './pageNaming';

export const PageNameContext = createContext(pageNaming.unnamed);
