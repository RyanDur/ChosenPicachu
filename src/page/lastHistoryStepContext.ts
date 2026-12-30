import {createContext} from 'react';
import {NavigationType} from 'react-router';

export const LastHistoryStepContext = createContext<NavigationType>(NavigationType.Pop);
