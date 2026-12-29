import {render} from '@testing-library/react';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {DemoTopics} from '@pages/Demos';
import {PageWithParts} from '@pages/Demos/PageWithParts';
import {ShownTopic} from '@pages/Demos/shownTopic';
import {demoPage, demosAt, partsFold, partsIndex} from '@pages/Demos/__test_support';
import {aggregations, tablesTab} from '@pages/Demos/Tables/__test_support';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {headingsOver} from '@__test_support/headingsOver';

const sortMenu = 'tables/menu';
const theSlices = 'tables/the-slices';
const theStillTable = 'tables/the-still-table';
const everyPart = (build: string) => [
  demosAt('tables/the-need-and-its-clues', build),
  demosAt('tables/the-sketch', build),
  demosAt('tables/the-slices', build),
  demosAt('tables/the-still-table', build),
  demosAt('tables/the-live-table-and-the-store', build),
  demosAt('tables/column', build),
  demosAt('tables/row', build),
  demosAt('tables/menu', build),
  demosAt('tables/resize', build)
];

describe('the tables parts panel', () => {
  test('should count the tables tab’s parts alone, with no time', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await demoPage.findSays('Nine parts')).toBeInTheDocument();
  });

  test('should count the parts beside a part alone, with no time', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    expect(await tablesTab.size()).toBeInTheDocument();
  });

  test('should still count the parts when they are hidden', async () => {
    render(<TestApp at={demosAt('tables', '?demos-parts=hidden')}/>);

    await partsFold.offersShowParts();

    expect(await demoPage.findSays('Nine parts')).toBeInTheDocument();
  });

  test('should give an entry its name, with no time beside it', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Start with the need');

    expect(entry).toHaveTextContent(/^Start with the need/);
    expect(entry).not.toHaveTextContent(/\d+ min/);
  });

  test('should hold the nine parts beside a tutorial, as the tab does', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    const index = await partsIndex.find();

    expect(partsIndex.titlesIn(index)).toEqual(['Start with the need',
      'Sketch a design from the need', 'Slice the design into stories', 'Read the market in a table',
      'Watch the market live', 'Move a column', 'Move a row', 'Order the rows by a measure', 'Widen a column']);
  });

  test('should mark the tutorial the reader is on as the current page', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    const index = await partsIndex.find();

    expect(partsIndex.currentIn(index)).toHaveAccessibleName('Order the rows by a measure');
  });

  test('should mark the part the reader is on as the current page', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    const index = await partsIndex.find();

    expect(partsIndex.currentIn(index)).toHaveAccessibleName('Slice the design into stories');
  });

  test('should lead beside a part to every part, with the build carried', async () => {
    render(<TestApp at={demosAt(theSlices, '?demos-world=vanilla')}/>);

    const index = await partsIndex.find();

    expect(partsIndex.addressesIn(index)).toEqual(everyPart('?demos-world=vanilla'));
  });

  test('should carry the build a reader chooses on a tutorial’s page to every part', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    await tablesTab.pick('Vanilla');

    expect(partsIndex.addressesIn(await partsIndex.find())).toEqual(everyPart('?demos-world=vanilla'));
  });

  test('should offer beside a part to hide the parts, said as expanded', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    expect(await partsFold.offersHideParts()).toBeInTheDocument();
  });

  test('should not hide the parts before the page’s script runs', async () => {
    render(<TestApp at={demosAt(theSlices)}>
      <PageBuiltAheadOfTime><ShownTopic value={DemoTopics.tables}><PageWithParts/></ShownTopic></PageBuiltAheadOfTime>
    </TestApp>);

    expect(await partsFold.offersHideParts()).toBeDisabled();
  });

  test('should say Hide parts controls the panel that holds the parts', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    const folded = await partsFold.panelControlled();

    expect(folded).toContainElement(await partsIndex.list());
  });

  test('should leave focus on Show parts, said as collapsed, after Enter on Hide parts', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    await partsFold.enterOnHideParts();

    expect(await partsFold.offersShowParts()).toHaveFocus();
  });

  test('should list the parts once beside a tutorial', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    await partsIndex.find();

    expect(demoPage.entriesLinking(/Widen a column$/)).toHaveLength(1);
  });

  test('should name a part’s page by its one title', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    const page = await tablesTab.region('Slice the design into stories');

    expect(tablesTab.titlesIn(page)).toEqual(['Slice the design into stories']);
  });

  test('should name a tutorial’s page by its one title', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    const page = await tablesTab.region('Order the rows by a measure');

    expect(tablesTab.titlesIn(page)).toEqual(['Order the rows by a measure']);
  });

  test('should come before a part’s title and its table', async () => {
    render(<TestApp at={demosAt(theStillTable)}/>);

    const [title] = tablesTab.titles('Read the market in a table', 2);
    const index = await partsIndex.find();
    const table = await tablesTab.stillTable();

    expect(outOfReadingOrder([index, title, table])).toEqual([]);
  });

  test('should come before a tutorial’s title and its table', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    const index = await partsIndex.find();
    const [title] = tablesTab.titles('Order the rows by a measure', 2);
    const table = await aggregations.framedBy('A table that keeps its rows in order');

    expect(outOfReadingOrder([index, title, table])).toEqual([]);
  });

  test('should leave a part’s table’s exhibit under the part’s own title, not under the parts', async () => {
    render(<TestApp at={demosAt(theStillTable)}/>);

    expect(headingsOver.ranked(await aggregations.findExhibitTitle('The table, standing still')))
      .toBe('Read the market in a table');
  });
});
