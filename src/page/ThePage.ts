import {createContext} from 'react';
import {emptyPage} from './emptyPage';

export type Page = Pick<Window, 'addEventListener' | 'removeEventListener' | 'origin'>;

export const ThePage = createContext<Page>(emptyPage);
