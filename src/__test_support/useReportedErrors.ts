import {useContext} from 'react';
import {ReportedErrorsContext} from './reportedErrorsContext';

export const useReportedErrors = (): readonly string[] => useContext(ReportedErrorsContext);
