import {FC, PropsWithChildren, useReducer} from 'react';
import {frameReport} from './frameReport';
import {FrameReportContext} from './frameReportContext';

export const FrameReportProvider: FC<PropsWithChildren> = ({children}) => {
  const [report, dispatch] = useReducer(frameReport.reduce, frameReport.initial);
  return <FrameReportContext value={{report, dispatch}}>{children}</FrameReportContext>;
};
