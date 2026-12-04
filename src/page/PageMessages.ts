import {createContext} from 'react';
import {heardNowhere} from './heardNowhere';

export type Messages = Pick<Window, 'addEventListener' | 'removeEventListener' | 'origin'>;

export const PageMessages = createContext<Messages>(heardNowhere);
