import {FC, PropsWithChildren, useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {frameState, frameStateChange, useFrameState} from '../../../../frame';
import {tradesHeldMessage, tradesAskedMessage} from '../../../../tradesFacts';
import {TradesFactsContext} from './tradesFactsContext';

export const FrameTradesProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {state, dispatch} = useFrameState();
  const {load} = state;

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        tradesHeldMessage.heard(data).map(trades => dispatch(frameStateChange.tradesHeld({trades})));
      }
    };
    page.addEventListener('message', hearing);
    framed.postMessage(tradesAskedMessage.telling(), page.origin);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, dispatch]);

  return <TradesFactsContext value={frameState.tradesIn(state)}>{children}</TradesFactsContext>;
};
