import {FC, PropsWithChildren, useReducer} from 'react';
import {deskReport} from './deskReport';
import {DeskReportContext} from './deskReportContext';
import {useDesk} from '../desk';

export const DeskReportProvider: FC<PropsWithChildren> = ({children}) => {
  const {charts} = useDesk();
  const [report, dispatch] = useReducer(deskReport.reduce, charts, deskReport.quiet);
  if (deskReport.behind(report, charts)) {
    dispatch(deskReport.seen({desk: charts}));
  }
  return <DeskReportContext.Provider value={{
    news: report.news,
    reported: (news, onDesk) => dispatch(deskReport.reported({news, onDesk}))
  }}>{children}</DeskReportContext.Provider>;
};
