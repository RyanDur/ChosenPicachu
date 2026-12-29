import {createContext} from 'react';
import {NavigationType} from 'react-router';

export const LastMoveContext = createContext<NavigationType>(NavigationType.Pop);
