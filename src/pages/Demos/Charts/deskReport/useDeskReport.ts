import {ContextType, useContext} from 'react';
import {DeskReportContext} from './deskReportContext';

export const useDeskReport = (): ContextType<typeof DeskReportContext> => useContext(DeskReportContext);
