import {createContext} from 'react';
import {Environment, emptyEnvironment} from '@transport';

export const EnvironmentContext = createContext<Environment>(emptyEnvironment);
