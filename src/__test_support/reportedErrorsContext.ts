import {createContext} from 'react';

export const ReportedErrorsContext = createContext<readonly string[]>([]);
