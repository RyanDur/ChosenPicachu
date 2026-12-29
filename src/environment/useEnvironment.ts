import {useContext} from 'react';
import type {Environment} from '@transport';
import {EnvironmentContext} from './environmentContext';

export const useEnvironment = (): Environment => useContext(EnvironmentContext);
