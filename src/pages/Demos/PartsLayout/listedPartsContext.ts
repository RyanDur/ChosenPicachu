import {createContext} from 'react';
import type {PartsGroup} from './partsListed';

export const ListedPartsContext = createContext<readonly PartsGroup[] | undefined>(undefined);
