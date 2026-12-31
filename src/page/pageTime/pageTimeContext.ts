import {createContext} from 'react';
import {PageTime} from './pageTime';
import {stoppedTime} from './stoppedTime';

export const PageTimeContext = createContext<PageTime>(stoppedTime);
