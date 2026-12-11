import {FC} from 'react';
import {StillTableInItsWorld} from './StillTableInItsWorld';
import {TheReadersChoices} from './theReadersChoices';
import {useReadersChoices} from './useReadersChoices';

export const StillTableAsChosen: FC = () =>
  <TheReadersChoices value={useReadersChoices()}><StillTableInItsWorld/></TheReadersChoices>;
