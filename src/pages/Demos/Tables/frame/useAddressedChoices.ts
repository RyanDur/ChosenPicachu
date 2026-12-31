import {useMemo} from 'react';
import {Maybe, some} from '@ryandur/sand';
import {useControls} from '../../readerSettings/useControls';
import {ReaderChoices} from '../readerChoices';
import {columnOrder} from '../columnOrder';
import {useColumnOrder} from '../keptArrangement';

type BuildChoices = Pick<ReaderChoices, 'rows' | 'ordered' | 'shares'>;

export const useAddressedChoices = ({rows, ordered, shares}: BuildChoices = {}): Maybe<ReaderChoices> => {
  const {widths, numbers} = useControls();
  const columns = columnOrder.writtenFrom(useColumnOrder().order);
  return useMemo(() => some({widths, numbers, columns, rows, ordered, shares}),
    [widths, numbers, columns, rows, ordered, shares]);
};
