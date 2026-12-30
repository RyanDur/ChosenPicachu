import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {explanation, listings} from '@pages/Demos/tutorial/__test_support';
import {nestedContextExhibit} from '@pages/Demos/ZIndex/nestedContextPart/NestedContextExhibit/__test_support/nestedContextExhibit';
import {zIndexTab} from '@pages/Demos/ZIndex/__test_support';

const nestedContextPath = 'z-index/why-9999-still-loses';
const title = 'Why 9999 still loses';

describe('why 9999 still loses, on its own page', () => {
  test('should say its markup was written for the page, above the style sheet taken from the site', async () => {
    render(<TestApp at={demosAt(nestedContextPath)}/>);

    expect(listings.readingOrder(await nestedContextExhibit.find()))
      .toEqual(['a listing', 'Written for this page', 'a listing from the site']);
  });

  test('should leave the sample marked where nothing was marked, once a step changes it', async () => {
    render(<TestApp at={demosAt(nestedContextPath)}/>);
    expect(await nestedContextExhibit.marks()).toHaveLength(0);

    await nestedContextExhibit.stepsTo('2 · A context inside');

    expect(await nestedContextExhibit.marks()).not.toHaveLength(0);
  });

  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(nestedContextPath)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 3 of 8');
  });

  test('should link why Third is on top, which it builds on, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(nestedContextPath, '?demos-raised=second')}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(explanation.opener(part), 'Why Third is on top')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second'));
  });

  test('should link how position places a box, which it builds on, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(nestedContextPath, '?demos-raised=second')}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(explanation.opener(part), 'How position places a box')).toHaveAttribute('href', demosAt('z-index/how-position-places-a-box', '?demos-raised=second'));
  });

  test('should say, on the exhibit’s first step, that card A forms no context yet', async () => {
    render(<TestApp at={demosAt(nestedContextPath)}/>);

    expect(await nestedContextExhibit.browserStatus()).toHaveTextContent(/^Card A forms no context yet\.$/);
  });

  test('should say, on the exhibit’s second step, that card A is now a context inside the page', async () => {
    render(<TestApp at={demosAt(nestedContextPath, '?demos-nesting=a-context-inside')}/>);

    expect(await nestedContextExhibit.browserStatus()).toHaveTextContent(/^Card A is now a context inside the page\.$/);
  });

  test('an exhibit saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt(nestedContextPath, '?nesting=a-context-inside')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-nesting=a-context-inside$/));
    expect(await nestedContextExhibit.browserStatus()).toHaveTextContent(/^Card A is now a context inside the page\.$/);
  });

  test('should show no menu', async () => {
    render(<TestApp at={demosAt(nestedContextPath)}/>);

    const part = await explanation.part(title);

    expect(explanation.buttonIfAny(part, /Sort by/)).not.toBeInTheDocument();
  });

  test('should lead back to part two’s page and on to part four’s page, by number and title, with the raised card carried', async () => {
    render(<TestApp at={demosAt(nestedContextPath, '?demos-raised=second')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 2. How position places a box', demosAt('z-index/how-position-places-a-box', '?demos-raised=second')],
      ['Next: 4. What else forms a stacking context', demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second')]
    ]);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(nestedContextPath)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(nestedContextPath)}/>);

    expect(await demoTabs.currentButNotPage()).toEqual(['Z-index']);
  });
});

describe('a context inside a context, in why 9999 still loses', () => {
  test('should open on the step a copied address names', async () => {
    render(<TestApp at={demosAt(nestedContextPath, '?demos-nesting=the-list-outside')}/>);

    expect(await nestedContextExhibit.step('4 · The list outside')).toBeChecked();
    expect(await nestedContextExhibit.browserStatus()).toHaveTextContent(/^The list opens over card B\.$/);
  });

  test('should go back to the step before on Back', async () => {
    render(<TestApp cameFrom={demosAt('z-index')} at={demosAt(nestedContextPath)}/>);
    await nestedContextExhibit.stepsTo('2 · A context inside');
    await waitFor(async () => expect(await nestedContextExhibit.step('2 · A context inside')).toBeChecked());

    await appAddress.back();

    await waitFor(async () => expect(await nestedContextExhibit.step('1 · The page')).toBeChecked());
  });
});

describe('why 9999 still loses, on the tab', () => {
  test('should link its title to its page, with the raised card carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-raised=second')}/>);

    const listing = partsPanel.entryOf(await partsPanel.find(), title);

    expect(explanation.linkNamed(listing, title)).toHaveAttribute('href', demosAt(nestedContextPath, '?demos-raised=second'));
  });

  test('should leave its exhibit to its page', async () => {
    render(<TestApp at={demosAt('z-index')}/>);
    await demoTabs.arrivedOn('Z-index');

    expect(nestedContextExhibit.query()).not.toBeInTheDocument();
  });
});
