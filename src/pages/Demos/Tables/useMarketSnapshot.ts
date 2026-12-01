import {useEffect, useState} from 'react';
import {has, maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {Measures} from '@pages/Demos/Market';
import {marketSnapshot} from './Builds/StillTable';

type Snapshot = {
  rows: readonly Measures[];
  busy: boolean;
  refused: boolean;
};

const waiting = (busy: boolean): Snapshot => ({rows: marketSnapshot.waitingRows, busy, refused: false});

const refusedAnswer: Snapshot = {rows: marketSnapshot.waitingRows, busy: false, refused: true};

export const useMarketSnapshot = (): Snapshot => {
  const {tradeHistory, tradeProduct} = useEnvironment();
  const [snapshot, setSnapshot] = useState(() => waiting(has(tradeHistory)));

  useEffect(() => maybe(tradeHistory, has).map(base => marketSnapshot.taken(base, tradeProduct)
    .onSuccess(rows => setSnapshot({rows, busy: false, refused: false}))
    .onFailure(() => setSnapshot(refusedAnswer))
    .cancel).orElse(() => undefined), [tradeHistory, tradeProduct]);

  return snapshot;
};
