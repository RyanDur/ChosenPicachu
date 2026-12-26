import {RefCallback, useCallback} from 'react';
import {MeasureAction} from './model';
import {useTableMeasures} from './useTableMeasures';
import {selfMeasures} from './selfMeasures';

export const useSelfMeasured = <Own extends Element>(
  measuring: (key: string, own: Own) => MeasureAction,
  key: string
): RefCallback<Own> => {
  const {measure} = useTableMeasures();
  return useCallback((own: Own) => selfMeasures.watched(own, () => measure(measuring(key, own))),
    [measuring, key, measure]);
};
