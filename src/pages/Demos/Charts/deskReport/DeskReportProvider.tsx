import {FC, PropsWithChildren, useReducer} from 'react';
import {deskReport} from './deskReport';
import {deskReporting} from './deskReporting';
import {useDesk} from '../useDesk';

export const DeskReportProvider: FC<PropsWithChildren> = ({children}) => {
  const {charts} = useDesk();
  const [report, dispatch] = useReducer(deskReport.reduce, charts, deskReport.quiet);
  if (deskReport.behind(report, charts)) {
    dispatch(deskReport.seen({desk: charts}));
  }
  return <deskReporting.Provider value={{
    said: report.said,
    reported: (words, onDesk) => dispatch(deskReport.reported({words, onDesk}))
  }}>{children}</deskReporting.Provider>;
};
