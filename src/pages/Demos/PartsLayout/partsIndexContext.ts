import {createContext} from 'react';
import type {PartsIndex} from './partsIndex';

export const PartsIndexContext = createContext<PartsIndex | undefined>(undefined);
