import {createContext} from 'react';
import {Environment, unconfigured} from '@transport';

export const EnvironmentContext = createContext<Environment>(unconfigured);
