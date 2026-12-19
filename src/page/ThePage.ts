import {createContext} from 'react';
import {emptyPage} from './emptyPage';

export type Page = Pick<Window, 'addEventListener' | 'removeEventListener' | 'origin'> & {
  readonly location: Pick<Location, 'search' | 'assign'>;
  readonly localStorage: Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;
  readonly sessionStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
};

export const ThePage = createContext<Page>(emptyPage);
