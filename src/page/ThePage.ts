import {createContext} from 'react';
import {emptyPage} from './emptyPage';

export type Page = Pick<Window, 'addEventListener' | 'removeEventListener' | 'origin'> & {
  readonly location: Pick<Location, 'search'>;
  readonly document: Pick<Document, 'activeElement'>;
};

export const ThePage = createContext<Page>(emptyPage);
