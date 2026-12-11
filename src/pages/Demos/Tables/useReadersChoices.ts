import {useMemo} from 'react';
import {Maybe, some} from '@ryandur/sand';
import {useControls} from '../Controls';
import {ReaderChoices} from './choicesMessage';
import {columnOrder} from './columnOrder';
import {useColumnOrder} from './useColumnOrder';

export const useReadersChoices = (): Maybe<ReaderChoices> => {
  const {widths, numbers} = useControls();
  const columns = columnOrder.writtenFrom(useColumnOrder().order);
  return useMemo(() => some({widths, numbers, columns}), [widths, numbers, columns]);
};
