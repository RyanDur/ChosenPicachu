import {FC} from 'react';
import {AccordionsExplained} from './Explained';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

export const Room: FC = () => useShownPart().partOrTab(
  () => <PartPage/>,
  () => <AccordionsExplained/>);
