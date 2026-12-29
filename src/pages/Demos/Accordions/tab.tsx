import {FC} from 'react';
import {AccordionsTab} from './AccordionsTab';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

export const Room: FC = () => useShownPart().partOrTab(
  () => <PartPage/>,
  () => <AccordionsTab/>);
