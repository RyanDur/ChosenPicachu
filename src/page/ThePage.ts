import {createContext} from 'react';
import {emptyPage} from './emptyPage';

export type Page = Pick<Window, 'addEventListener' | 'removeEventListener' | 'origin'> & {
  readonly location: Pick<Location, 'search'>;
};

export const ThePage = createContext<Page>(emptyPage);
