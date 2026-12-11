import {FC, useMemo} from 'react';
import {some} from '@ryandur/sand';
import {useControls} from '../Controls';
import {StillTableInItsWorld} from './StillTableInItsWorld';
import {TheReadersChoices} from './theReadersChoices';

export const StillTableAsChosen: FC = () => {
  const {widths, numbers} = useControls();
  const readerChoices = useMemo(() => some({widths, numbers}), [widths, numbers]);
  return <TheReadersChoices value={readerChoices}><StillTableInItsWorld/></TheReadersChoices>;
};
