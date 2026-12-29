import {FC} from 'react';
import {Line} from '../Recipe';
import {AccordionProps} from './accordionProps';

export type AccordionBuild = {
  readonly Accordion: FC<AccordionProps>;
  readonly sample: Line[];
};
