import {createContext} from 'react';

export type OpenFolds = readonly string[];

export const OpenFoldsContext = createContext<OpenFolds>([]);
