import {createContext} from 'react';
import type {PartsEntry} from './parts-listed';

export const ListedEntry = createContext<PartsEntry | undefined>(undefined);
