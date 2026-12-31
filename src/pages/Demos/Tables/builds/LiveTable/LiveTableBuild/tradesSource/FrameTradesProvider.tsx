import {FC, PropsWithChildren, useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {frameFacts, frameFactsChange, useFrameFacts, useFrameMessages} from '../../../../frame';
import {tradesHeldMessage, tradesAskedMessage} from '../../../../tradesFacts';
import {TradesFactsContext} from './tradesFactsContext';

export const FrameTradesProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {facts, dispatch} = useFrameFacts();
  const {load} = facts;

  useFrameMessages({
    load,
    hears: message => {
      tradesHeldMessage.heard(message).map(trades => dispatch(frameFactsChange.tradesHeld({trades})));
    }
  });
  useEffect(() => {
    maybe(load).map(({framed}) => framed.postMessage(tradesAskedMessage.telling(), page.origin));
  }, [load, page]);

  return <TradesFactsContext value={frameFacts.tradesIn(facts)}>{children}</TradesFactsContext>;
};
