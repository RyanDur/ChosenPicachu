import {FC, PropsWithChildren, useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/thePage';
import {frameHeard, frameHeardChange, useFramedTableTold} from './frame';
import {tradesHeldMessage} from './tradesHeldMessage';
import {tradesAskedMessage} from './tradesAskedMessage';
import {TradesHeldContext} from './tradesHeldContext';

export const FrameTradesProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {heard, dispatch} = useFramedTableTold();
  const {load} = heard;

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        tradesHeldMessage.heard(data).map(told => dispatch(frameHeardChange.tradesHeld({told})));
      }
    };
    page.addEventListener('message', hearing);
    framed.postMessage(tradesAskedMessage.telling(), page.origin);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, dispatch]);

  return <TradesHeldContext value={frameHeard.tradesIn(heard)}>{children}</TradesHeldContext>;
};
