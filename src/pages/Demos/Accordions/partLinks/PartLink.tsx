import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {accordionParts, BookPart} from '../partPages';

export const PartLink: FC<{part: BookPart}> = ({part}) =>
  <DemoLink {...accordionParts.placeOf(part)}>{accordionParts.nameOf(part)}</DemoLink>;
