import {useContext} from 'react';
import {TheSitting} from './theSitting';

export const useNewGameId = (): string => useContext(TheSitting);
