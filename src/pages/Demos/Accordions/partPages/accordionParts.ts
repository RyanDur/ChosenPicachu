import {Maybe, maybe} from '@ryandur/sand';
import {accordionPartListings} from './accordionPartListings';
import {DemoTopics} from '@pages/Demos/demoTopics';
import {demoTab} from '@pages/Demos/demoTab';
import type {Place} from '@navigation/searchParams';
import type {Language} from '@pages/Demos/language';

export type AccordionPart = keyof typeof accordionPartListings;

const bookParts = [
  'html-alone-heading',
  'remembers-heading',
  'max-height-guess-heading',
  'measured-heading',
  'platform-way-heading',
  'motion-heading'
] as const;

export type BookPart = typeof bookParts[number];

const titles: Record<BookPart, string> = {
  'html-alone-heading': 'An accordion in HTML alone',
  'remembers-heading': 'A box remembers the fold, and a rule reads it',
  'max-height-guess-heading': 'The max-height guess',
  'measured-heading': 'The measured height',
  'platform-way-heading': 'What the platform gives now',
  'motion-heading': 'How a sliding fold moves'
};

type HeadedPart = {heading: BookPart; languages: readonly Language[]};

type Told = {heading: BookPart; name: string; ordinal: number; says: string};

type Listed = Place & {title: string; says: string; languages: readonly Language[]};

type AccordionParts = {
  told: (part: AccordionPart) => Told;
  addressOf: (part: AccordionPart) => string;
  shownAt: (pathname: string) => Maybe<AccordionPart>;
  whereIs: (heading: BookPart) => Place;
  listed: (heading: BookPart) => Listed;
  titleOf: (heading: BookPart) => string;
  numbered: (heading: BookPart) => string;
  previousOf: (part: AccordionPart) => Maybe<BookPart>;
  nextOf: (part: AccordionPart) => Maybe<BookPart>;
  inTheBook: number;
};

const listings: Record<AccordionPart, HeadedPart> = {
  'a-box-remembers-the-fold': {heading: 'remembers-heading', languages: ['HTML', 'CSS']},
  'the-max-height-guess': {heading: 'max-height-guess-heading', languages: ['HTML', 'CSS']},
  'the-measured-height': {heading: 'measured-heading', languages: ['HTML', 'CSS', 'JavaScript']},
  'what-the-platform-gives-now': {heading: 'platform-way-heading', languages: ['HTML', 'CSS']},
  'how-a-sliding-fold-moves': {heading: 'motion-heading', languages: ['CSS']}
};

const htmlAlone: Pick<Listed, 'says' | 'languages'> = {
  says: 'The browser shows and hides a details element’s text and remembers whether it is open, with no CSS and no script.',
  languages: ['HTML']
};

const tabAddress = demoTab.address(DemoTopics.accordions);

const addressOf = (part: AccordionPart): string => `${tabAddress}${part}/`;

const placeOf = (heading: BookPart): number => bookParts.indexOf(heading);

const besidePart = (part: AccordionPart, step: number): Maybe<BookPart> =>
  maybe(bookParts[placeOf(listings[part].heading) + step]);

const isPart = (name: string): name is AccordionPart => Object.keys(listings).includes(name);

const parts = Object.keys(listings).filter(isPart);

const partWith = (heading: BookPart): Maybe<AccordionPart> =>
  maybe(parts.find(part => listings[part].heading === heading));

const whereIs = (heading: BookPart): Place =>
  partWith(heading).either(
    part => ({to: addressOf(part)}),
    () => ({to: tabAddress, heading}));

const listed = (heading: BookPart): Listed => ({
  ...whereIs(heading),
  title: titles[heading],
  ...partWith(heading).either(
    part => ({says: accordionPartListings[part].description, languages: listings[part].languages}),
    () => htmlAlone)
});

const partAt = (pathname: string): Maybe<AccordionPart> => {
  const named = pathname.slice(tabAddress.length, -1);
  return maybe(isPart(named) && pathname === addressOf(named) ? named : undefined);
};

export const accordionParts: AccordionParts = {
  told: part => {
    const {heading} = listings[part];
    return {
      heading,
      name: titles[heading],
      ordinal: placeOf(heading) + 1,
      says: accordionPartListings[part].description
    };
  },
  addressOf,
  shownAt: partAt,
  whereIs,
  listed,
  titleOf: heading => titles[heading],
  numbered: heading => `${placeOf(heading) + 1}. ${titles[heading]}`,
  previousOf: part => besidePart(part, -1),
  nextOf: part => besidePart(part, 1),
  inTheBook: bookParts.length
};
