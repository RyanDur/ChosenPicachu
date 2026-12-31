import {Maybe} from '@ryandur/sand';
import {PartBook, partBook} from '@pages/Demos/part/partBook';
import {partPages} from '@pages/Demos/part/partPages';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {accordionPartListings} from './accordionPartListings';

export type AccordionPart = keyof typeof accordionPartListings;

export type BookPart = 'html-alone' | AccordionPart;

type AccordionParts = PartBook<BookPart> & {readonly shownAt: (pathname: string) => Maybe<AccordionPart>};

const groups = {usedTo: 'How we used to build a fold', platform: 'What the platform gives now'} as const;

const pages = partPages.of(Tabs.accordions, accordionPartListings);

const htmlAlone = {
  to: demoTab.address(Tabs.accordions),
  says: 'The browser shows and hides a details element’s text and remembers whether it is open, with no CSS and no script.'
};

const book = partBook.of<BookPart>({
  tab: Tabs.accordions,
  parts: {
    'html-alone': {name: 'An accordion in HTML alone', languages: ['HTML']},
    'a-box-remembers-the-fold': {
      name: 'A box remembers the fold, and a rule reads it', group: groups.usedTo, languages: ['HTML', 'CSS']
    },
    'the-max-height-guess': {name: 'The max-height guess', group: groups.usedTo, languages: ['HTML', 'CSS']},
    'the-measured-height': {
      name: 'The measured height', group: groups.usedTo, languages: ['HTML', 'CSS', 'JavaScript']
    },
    'what-the-platform-gives-now': {
      name: 'What the platform gives now', group: groups.platform, languages: ['HTML', 'CSS']
    },
    'how-a-sliding-fold-moves': {name: 'How a sliding fold moves', group: groups.platform, languages: ['CSS']}
  },
  entryOf: (part, headingId) => pages.has(part) ? pages.entryOf(part) : {...htmlAlone, heading: headingId}
});

export const accordionParts: AccordionParts = {...book, shownAt: pages.shownAt};
