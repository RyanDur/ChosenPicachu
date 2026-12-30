import {createContext} from 'react';
import type {PartsEntry} from '../../partsIndex';

export const PartsEntryContext = createContext<PartsEntry | undefined>(undefined);
