import {PartsIndex} from '../../PartsLayout';
import {accordionParts} from './accordionParts';

export const accordionsPartsIndex: PartsIndex = [
  {entries: [accordionParts.entryOf('html-alone-heading')]},
  {label: 'How we used to build a fold', entries: (['remembers-heading', 'max-height-guess-heading', 'measured-heading'] as const).map(accordionParts.entryOf)},
  {label: 'What the platform gives now', entries: (['platform-way-heading', 'motion-heading'] as const).map(accordionParts.entryOf)}
];
