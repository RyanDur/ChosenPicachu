import {ContextType, useContext} from 'react';
import {deskReporting} from './deskReporting';

export const useDeskReport = (): ContextType<typeof deskReporting> => useContext(deskReporting);
