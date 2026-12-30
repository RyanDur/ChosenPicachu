import {FC, PropsWithChildren, useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {frameReport, frameReportChange, useFrameReport} from '../../../../frame';
import {tradesHeldMessage, tradesAskedMessage} from '../../../../tradesReport';
import {TradesReportContext} from './tradesReportContext';

export const FrameTradesProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {report, dispatch} = useFrameReport();
  const {load} = report;

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        tradesHeldMessage.heard(data).map(trades => dispatch(frameReportChange.tradesHeld({trades})));
      }
    };
    page.addEventListener('message', hearing);
    framed.postMessage(tradesAskedMessage.telling(), page.origin);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, dispatch]);

  return <TradesReportContext value={frameReport.tradesIn(report)}>{children}</TradesReportContext>;
};
