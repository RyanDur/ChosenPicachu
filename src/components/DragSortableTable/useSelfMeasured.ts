import {RefCallback, useCallback} from 'react';
import {MeasureAction} from './model';
import {useTableMeasures} from './useTableMeasures';
import {selfMeasures} from './measuring';

export const useSelfMeasured = <Own extends Element>(
  measuring: (key: string, part: Own) => MeasureAction,
  key: string
): RefCallback<Own> => {
  const {measure} = useTableMeasures();
  return useCallback((part: Own) => selfMeasures.watched(part, () => measure(measuring(key, part))),
    [measuring, key, measure]);
};
