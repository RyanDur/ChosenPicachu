import {createContext} from 'react';
import {FrameReport, frameReport} from './frameReport';
import {FrameReportChange} from './frameReportChange';

export type HeldFrameReport = {
  readonly report: FrameReport;
  readonly dispatch: (change: FrameReportChange) => void;
};

export const FrameReportContext = createContext<HeldFrameReport>({
  report: frameReport.initial, dispatch: () => undefined
});
