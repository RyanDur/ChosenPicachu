import {Maybe, maybe} from '@ryandur/sand';
import {PartBook, partBook} from '@pages/Demos/part/partBook';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {accordionPartListings} from './accordionPartListings';

export type AccordionPart = keyof typeof accordionPartListings;

export type BookPart = 'html-alone' | AccordionPart;

type AccordionParts = PartBook<BookPart> & {
  readonly addressOf: (part: AccordionPart) => string;
  readonly shownAt: (pathname: string) => Maybe<AccordionPart>;
};

const tabAddress = demoTab.address(Tabs.accordions);

const addressOf = (part: AccordionPart): string => `${tabAddress}${part}/`;

const isPart = (name: string): name is AccordionPart => name in accordionPartListings;

const htmlAlone = {
  to: tabAddress,
  heading: 'html-alone-heading',
  says: 'The browser shows and hides a details element’s text and remembers whether it is open, with no CSS and no script.'
};

const book = partBook.of<BookPart>({
  tab: Tabs.accordions,
  parts: {
    'html-alone': {name: 'An accordion in HTML alone', languages: ['HTML']},
    'a-box-remembers-the-fold': {
      name: 'A box remembers the fold, and a rule reads it',
      group: 'How we used to build a fold',
      languages: ['HTML', 'CSS']
    },
    'the-max-height-guess': {
      name: 'The max-height guess', group: 'How we used to build a fold', languages: ['HTML', 'CSS']
    },
    'the-measured-height': {
      name: 'The measured height', group: 'How we used to build a fold', languages: ['HTML', 'CSS', 'JavaScript']
    },
    'what-the-platform-gives-now': {
      name: 'What the platform gives now', group: 'What the platform gives now', languages: ['HTML', 'CSS']
    },
    'how-a-sliding-fold-moves': {
      name: 'How a sliding fold moves', group: 'What the platform gives now', languages: ['CSS']
    }
  },
  entryOf: part => isPart(part) ? {to: addressOf(part), says: accordionPartListings[part].description} : htmlAlone
});

export const accordionParts: AccordionParts = {
  ...book,
  addressOf,
  shownAt: pathname =>
    maybe(Object.keys(accordionPartListings).filter(isPart).find(part => addressOf(part) === pathname))
};
