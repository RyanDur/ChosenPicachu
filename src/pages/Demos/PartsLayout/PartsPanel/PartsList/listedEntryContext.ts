import {createContext} from 'react';
import type {PartsEntry} from '../../partsListed';

export const ListedEntryContext = createContext<PartsEntry | undefined>(undefined);
