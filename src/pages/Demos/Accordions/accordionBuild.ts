import {FC} from 'react';
import {Line} from '@components/samples';
import {AccordionProps} from './accordionProps';

export type AccordionBuild = {
  readonly Accordion: FC<AccordionProps>;
  readonly sample: Line[];
};
