import {createContext} from 'react';
import {Waiting, waiting} from './waiting';

export const TheWaiting = createContext<Waiting>(waiting.initial(''));
