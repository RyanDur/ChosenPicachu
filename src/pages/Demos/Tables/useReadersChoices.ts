import {useMemo} from 'react';
import {Maybe, some} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {useControls} from '../Controls';
import {ReaderChoices} from './choicesMessage';
import {columnOrder} from './columnOrder';

export const useReadersChoices = (): Maybe<ReaderChoices> => {
  const {widths, numbers} = useControls();
  const {[columnOrder.name]: written} = useDecodedSearchParams({[columnOrder.name]: columnOrder.decoder});
  const columns = columnOrder.writtenFrom(columnOrder.columnsFrom(written));
  return useMemo(() => some({widths, numbers, columns}), [widths, numbers, columns]);
};
