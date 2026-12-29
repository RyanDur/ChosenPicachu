import {createContext} from 'react';
import type {ListedParts} from './partsListed';

export const ListedPartsContext = createContext<ListedParts | undefined>(undefined);
