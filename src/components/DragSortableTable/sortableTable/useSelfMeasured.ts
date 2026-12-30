import {RefCallback, useCallback} from 'react';
import {MeasureAction} from '../model';
import {useTableMeasures} from './useTableMeasures';
import {selfMeasures} from '../measurement';

export const useSelfMeasured = <Key, Own extends Element>(
  measuring: (key: Key, part: Own) => MeasureAction,
  key: Key
): RefCallback<Own> => {
  const {measure} = useTableMeasures();
  return useCallback((part: Own) => selfMeasures.watched(part, () => measure(measuring(key, part))),
    [measuring, key, measure]);
};
