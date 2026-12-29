import {PartsGroup} from '../../PartsLayout';
import {BookPart, accordionParts} from './accordionParts';

const entryOf = (heading: BookPart) => {
  const {to, heading: fragment, title, says, languages} = accordionParts.listed(heading);
  return {to, heading: fragment, name: title, says, languages};
};

export const accordionsListed: readonly PartsGroup[] = [
  {entries: [entryOf('html-alone-heading')]},
  {label: 'How we used to build a fold', entries: (['remembers-heading', 'max-height-guess-heading', 'measured-heading'] as const).map(entryOf)},
  {label: 'What the platform gives now', entries: (['platform-way-heading', 'motion-heading'] as const).map(entryOf)}
];
