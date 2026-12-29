import {createContext} from 'react';
import type {PartsEntry} from '../partsListed';

export const ListedEntry = createContext<PartsEntry | undefined>(undefined);
