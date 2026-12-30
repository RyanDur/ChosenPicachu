import {useContext} from 'react';
import {FrameReportContext, HeldFrameReport} from './frameReportContext';

export const useFrameReport = (): HeldFrameReport => useContext(FrameReportContext);
