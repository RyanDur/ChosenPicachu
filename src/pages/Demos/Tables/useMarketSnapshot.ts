import {useEffect, useReducer} from 'react';
import {has, maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {useEnvironment} from '@environment';
import {marketSnapshot, Snapshot} from './Builds/StillTable';

type SnapshotAnswered = {readonly type: 'answered'; readonly rows: Snapshot['rows']};
type SnapshotRefused = {readonly type: 'refused'};
type SnapshotChange = SnapshotAnswered | SnapshotRefused;

const change = actions.creatorsOf<SnapshotChange>();
const answered = change('answered');
const refused = change('refused');

const waiting = (busy: boolean): Snapshot => ({rows: marketSnapshot.waitingRows, busy, refused: false});

const reduce = reducers.from<Snapshot, SnapshotChange>({
  answered: (_, {rows}): Snapshot => ({rows, busy: false, refused: false}),
  refused: (): Snapshot => ({rows: marketSnapshot.waitingRows, busy: false, refused: true})
});

export const useMarketSnapshot = (): Snapshot => {
  const {tradeHistory, tradeProduct} = useEnvironment();
  const [snapshot, dispatch] = useReducer(reduce, has(tradeHistory), waiting);

  useEffect(() => maybe(tradeHistory, has).map(base => marketSnapshot.taken(base, tradeProduct)
    .onSuccess(rows => dispatch(answered({rows})))
    .onFailure(() => dispatch(refused()))
    .cancel).orElse(() => undefined), [tradeHistory, tradeProduct]);

  return snapshot;
};
