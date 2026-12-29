import {FC} from 'react';
import {AccordionsIntroduction} from './AccordionsIntroduction';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

export const Room: FC = () => useShownPart().partOrTab(
  () => <PartPage/>,
  () => <AccordionsIntroduction/>);
