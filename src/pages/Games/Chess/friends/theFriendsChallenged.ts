import {createContext} from 'react';
import {Maybe, nothing} from '@ryandur/sand';

export const TheFriendsChallenged = createContext<Maybe<() => void>>(nothing());
