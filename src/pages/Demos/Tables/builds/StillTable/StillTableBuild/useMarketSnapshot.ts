import {useEffect, useState} from 'react';
import {has, maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {marketSnapshot} from '../marketSnapshot';
import {TableSnapshot} from '../tableSnapshotContext';

const waiting = (busy: boolean): TableSnapshot => ({rows: marketSnapshot.waitingRows, busy, refused: false});

const refusedAnswer: TableSnapshot = {rows: marketSnapshot.waitingRows, busy: false, refused: true};

export const useMarketSnapshot = (): TableSnapshot => {
  const {tradeHistory, tradeProduct} = useEnvironment();
  const [snapshot, setSnapshot] = useState(() => waiting(has(tradeHistory)));

  useEffect(() => maybe(tradeHistory, has).map(base => marketSnapshot.taken(base, tradeProduct)
    .onSuccess(rows => setSnapshot({rows, busy: false, refused: false}))
    .onFailure(() => setSnapshot(refusedAnswer))
    .cancel).orElse(() => undefined), [tradeHistory, tradeProduct]);

  return snapshot;
};
