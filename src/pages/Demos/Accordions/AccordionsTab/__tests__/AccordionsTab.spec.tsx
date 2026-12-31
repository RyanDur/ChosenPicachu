import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {accordionPartListings} from '@pages/Demos/Accordions/partPages/accordionPartListings';
import {appAddress} from '@__test_support/appAddress';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {readingOrder} from '@__test_support/readingOrder';
import {explanation, listings} from '@pages/Demos/tutorial/__test_support';
import {accordionsTab} from '@pages/Demos/Accordions/__test_support/accordionsTab';

const htmlAlone = 'An accordion in HTML alone';
const source = 'The exhibit’s source';
const listingHeading = 'HTML · the exhibit’s source';

const titles = [htmlAlone, 'A box remembers the fold, and a rule reads it', 'The max-height guess', 'The measured height',
  'What the platform gives now', 'How a sliding fold moves'];

describe('the accordions tab', () => {
  test('should name no two regions the same, with inclusive chosen, so every landmark is its own', async () => {
    render(<TestApp at={demosAt('accordions', '?demos-fold-type=inclusive')}/>);

    await explanation.part('Accordions');
    const names = explanation.partNames();

    expect(names.filter((name, at) => names.indexOf(name) !== at)).toEqual([]);
  });

  test('should name no two regions the same, with exclusive chosen, so every landmark is its own', async () => {
    render(<TestApp at={demosAt('accordions', '?demos-fold-type=exclusive')}/>);

    await explanation.part('Accordions');
    const names = explanation.partNames();

    expect(names.filter((name, at) => names.indexOf(name) !== at)).toEqual([]);
  });

  test('should title the exhibit, then its source', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const tab = await explanation.part('Accordions');

    expect(explanation.partTitles(tab)).toEqual([htmlAlone, source]);
  });

  test('should open on the exclusive type, and write the type chosen into the address', async () => {
    render(<TestApp at={demosAt('accordions')}/>);
    const types = await accordionsTab.choice('fold type');
    expect(accordionsTab.pill(types, 'Exclusive')).toBeChecked();

    await accordionsTab.choose('fold type', 'Inclusive');

    expect(demosPage.urlSearch()).toHaveTextContent(/[?&]demos-fold-type=inclusive(&|$)/);
    expect(accordionsTab.pill(types, 'Inclusive')).toBeChecked();
  });

  test('should offer no fold motion, which its accordion would not follow', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    await accordionsTab.choice('fold type');

    expect(accordionsTab.dialIfOffered('fold motion')).not.toBeInTheDocument();
  });
});

describe('the parts panel', () => {
  test('should list the six parts in order, the accordion in HTML alone first', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const partsPanel = await accordionsTab.partsPanel();

    expect(accordionsTab.titlesIn(partsPanel)).toEqual(titles);
  });

  test('should list the three old ways under how we used to build a fold', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const partsPanel = await accordionsTab.partsPanel();

    expect(accordionsTab.titlesUnder(partsPanel, 'How we used to build a fold')).toEqual(titles.slice(1, 4));
  });

  test('should list the platform and how a sliding fold moves under what the platform gives now', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const partsPanel = await accordionsTab.partsPanel();

    expect(accordionsTab.titlesUnder(partsPanel, 'What the platform gives now')).toEqual(titles.slice(4));
  });

  test('should come before the accordion in HTML alone and the exhibit’s source', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const partsPanel = await accordionsTab.partsPanel();
    const accordion = await accordionsTab.htmlAlone();
    const itsSource = await explanation.part(source);

    expect(readingOrder.breaks([partsPanel, accordion, itsSource])).toEqual([]);
  });

  test('should mark no part as the current page on the tab, though the accordion in HTML alone stands on it', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const partsPanel = await accordionsTab.partsPanel();

    expect(accordionsTab.currentPagesIn(partsPanel)).toEqual([]);
  });

  test('should give the measured height its name, with no time beside it', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const entry = accordionsTab.entryOf(await accordionsTab.partsPanel(), 'The measured height');

    expect(entry).toHaveTextContent(/^The measured height/);
    expect(entry).not.toHaveTextContent(/\d+ min/);
  });

  test('should say what the part “An accordion in HTML alone” does, under its title, on a one-column page', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const entry = accordionsTab.entryOf(await accordionsTab.partsPanel(), htmlAlone);

    expect(explanation.saying(entry, 'The browser shows and hides a details element’s text and remembers whether it is open, ' +
      'with no CSS and no script.')).toBeInTheDocument();
  });

  test('should open the page of “A box remembers the fold, and a rule reads it” when a reader follows it, with the fold choices carried', async () => {
    const from = demosAt('accordions', '?demos-fold-type=inclusive&demos-fold-motion=drawer');
    render(<TestApp at={from}/>);

    await accordionsTab.openPart('A box remembers the fold, and a rule reads it');

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('accordions/a-box-remembers-the-fold', '?demos-fold-type=inclusive&demos-fold-motion=drawer'));
  });

  test('should say what the part “A box remembers the fold, and a rule reads it” does, under its title, on a one-column page', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const entry = accordionsTab.entryOf(await accordionsTab.partsPanel(), 'A box remembers the fold, and a rule reads it');

    expect(explanation.saying(entry, accordionPartListings['a-box-remembers-the-fold'].description)).toBeInTheDocument();
  });

  test('should open the page of “The max-height guess” when a reader follows it, with the fold choices carried', async () => {
    const from = demosAt('accordions', '?demos-fold-type=inclusive&demos-fold-motion=drawer');
    render(<TestApp at={from}/>);

    await accordionsTab.openPart('The max-height guess');

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('accordions/the-max-height-guess', '?demos-fold-type=inclusive&demos-fold-motion=drawer'));
  });

  test('should say what the part “The max-height guess” does, under its title, on a one-column page', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const entry = accordionsTab.entryOf(await accordionsTab.partsPanel(), 'The max-height guess');

    expect(explanation.saying(entry, accordionPartListings['the-max-height-guess'].description)).toBeInTheDocument();
  });

  test('should open the page of “The measured height” when a reader follows it, with the fold choices carried', async () => {
    const from = demosAt('accordions', '?demos-fold-type=inclusive&demos-fold-motion=drawer');
    render(<TestApp at={from}/>);

    await accordionsTab.openPart('The measured height');

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('accordions/the-measured-height', '?demos-fold-type=inclusive&demos-fold-motion=drawer'));
  });

  test('should say what the part “The measured height” does, under its title, on a one-column page', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const entry = accordionsTab.entryOf(await accordionsTab.partsPanel(), 'The measured height');

    expect(explanation.saying(entry, accordionPartListings['the-measured-height'].description)).toBeInTheDocument();
  });

  test('should open the page of “What the platform gives now” when a reader follows it, with the fold choices carried', async () => {
    const from = demosAt('accordions', '?demos-fold-type=inclusive&demos-fold-motion=drawer');
    render(<TestApp at={from}/>);

    await accordionsTab.openPart('What the platform gives now');

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('accordions/what-the-platform-gives-now', '?demos-fold-type=inclusive&demos-fold-motion=drawer'));
  });

  test('should say what the part “What the platform gives now” does, under its title, on a one-column page', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const entry = accordionsTab.entryOf(await accordionsTab.partsPanel(), 'What the platform gives now');

    expect(explanation.saying(entry, accordionPartListings['what-the-platform-gives-now'].description)).toBeInTheDocument();
  });

  test('should open the page of “How a sliding fold moves” when a reader follows it, with the fold choices carried', async () => {
    const from = demosAt('accordions', '?demos-fold-type=inclusive&demos-fold-motion=drawer');
    render(<TestApp at={from}/>);

    await accordionsTab.openPart('How a sliding fold moves');

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('accordions/how-a-sliding-fold-moves', '?demos-fold-type=inclusive&demos-fold-motion=drawer'));
  });

  test('should say what the part “How a sliding fold moves” does, under its title, on a one-column page', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const entry = accordionsTab.entryOf(await accordionsTab.partsPanel(), 'How a sliding fold moves');

    expect(explanation.saying(entry, accordionPartListings['how-a-sliding-fold-moves'].description)).toBeInTheDocument();
  });
});

describe('the accordion in HTML alone', () => {
  test('should hold three folds, basalt, cinder and meadow, in that order', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const folds = await accordionsTab.firstFigure();

    expect(explanation.foldLabelsIn(folds)).toEqual(['basalt', 'cinder', 'meadow']);
  });

  test('should say beside its name that it is written in HTML, with no CSS and no script', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const exhibit = await accordionsTab.htmlAlone();

    expect(accordionsTab.writtenInOf(exhibit)).toEqual(['HTML', 'no CSS', 'no script']);
  });

  test('should hold its fold type in the exhibit, after its folds', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const exhibit = await accordionsTab.htmlAlone();
    const foldType = accordionsTab.choiceIn(exhibit, 'fold type');

    expect(readingOrder.breaks([await accordionsTab.firstFigure(), foldType])).toEqual([]);
  });
});

describe('the exhibit’s source', () => {
  test('should hold the exhibit’s listing as its first figure', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const itsSource = await explanation.part(source);

    expect(explanation.firstFigureIn(itsSource)).toBe(listings.headed(itsSource, listingHeading));
  });

  test('should, with exclusive chosen, give each number in the listing a note under it', async () => {
    render(<TestApp at={demosAt('accordions', '?demos-fold-type=exclusive')}/>);

    const listing = listings.headed(await explanation.part(source), listingHeading);

    expect(listings.noteNumbers(listing)).toEqual(['1', '2', '3']);
  });

  test('should, with exclusive chosen, link the exclusive exhibit’s file on GitHub', async () => {
    render(<TestApp at={demosAt('accordions', '?demos-fold-type=exclusive')}/>);

    const listing = listings.headed(await explanation.part(source), listingHeading);

    expect(listings.sourceLink(listing)).toEqual(['AccordionsTab/ExclusiveDetails.tsx on GitHub',
      expect.stringMatching(/\/src\/pages\/Demos\/Accordions\/AccordionsTab\/ExclusiveDetails\.tsx$/)]);
  });

  test('should, with inclusive chosen, give each number in the listing a note under it', async () => {
    render(<TestApp at={demosAt('accordions', '?demos-fold-type=inclusive')}/>);

    const listing = listings.headed(await explanation.part(source), listingHeading);

    expect(listings.noteNumbers(listing)).toEqual(['1', '2']);
  });

  test('should, with inclusive chosen, link the inclusive exhibit’s file on GitHub', async () => {
    render(<TestApp at={demosAt('accordions', '?demos-fold-type=inclusive')}/>);

    const listing = listings.headed(await explanation.part(source), listingHeading);

    expect(listings.sourceLink(listing)).toEqual(['AccordionsTab/InclusiveDetails.tsx on GitHub',
      expect.stringMatching(/\/src\/pages\/Demos\/Accordions\/AccordionsTab\/InclusiveDetails\.tsx$/)]);
  });

  test('should, with exclusive chosen, link name to MDN in note 3, on the shared name', async () => {
    render(<TestApp at={demosAt('accordions', '?demos-fold-type=exclusive')}/>);

    const listing = listings.headed(await explanation.part(source), listingHeading);

    expect(listings.linksInNote(listing, '3')).toEqual([['name', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details#name']]);
  });
});
