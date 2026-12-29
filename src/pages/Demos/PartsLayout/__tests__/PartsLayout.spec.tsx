import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {Tabs} from '@pages/Demos/tab';
import {PartsLayout} from '@pages/Demos/PartsLayout/PartsLayout';
import {PartBuiltAheadOfTime} from '@pages/Demos/__test_support/PartBuiltAheadOfTime';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsHead} from '@pages/Demos/PartsLayout/PartsHead/__test_support/partsHead';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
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

    expect(await demosPage.findSays('Nine parts')).toBeInTheDocument();
  });

  test('should count the parts beside a part alone, with no time', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    expect(await tablesTab.size()).toBeInTheDocument();
  });

  test('should still count the parts when they are hidden', async () => {
    render(<TestApp at={demosAt('tables', '?demos-parts=hidden')}/>);

    await partsHead.offersShowParts();

    expect(await demosPage.findSays('Nine parts')).toBeInTheDocument();
  });

  test('should give an entry its name, with no time beside it', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const entry = partsPanel.entryOf(await partsPanel.find(), 'Start with the need');

    expect(entry).toHaveTextContent(/^Start with the need/);
    expect(entry).not.toHaveTextContent(/\d+ min/);
  });

  test('should hold the nine parts beside a tutorial, as the tab does', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.titlesIn(panel)).toEqual(['Start with the need',
      'Sketch a design from the need', 'Slice the design into stories', 'Read the market in a table',
      'Watch the market live', 'Move a column', 'Move a row', 'Order the rows by a measure', 'Widen a column']);
  });

  test('should mark the tutorial the reader is on as the current page', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.currentIn(panel)).toHaveAccessibleName('Order the rows by a measure');
  });

  test('should mark the part the reader is on as the current page', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.currentIn(panel)).toHaveAccessibleName('Slice the design into stories');
  });

  test('should lead beside a part to every part, with the build carried', async () => {
    render(<TestApp at={demosAt(theSlices, '?demos-world=vanilla')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.addressesIn(panel)).toEqual(everyPart('?demos-world=vanilla'));
  });

  test('should carry the build a reader chooses on a tutorial’s page to every part', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    await tablesTab.pick('Vanilla');

    expect(partsPanel.addressesIn(await partsPanel.find())).toEqual(everyPart('?demos-world=vanilla'));
  });

  test('should offer beside a part to hide the parts, said as expanded', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    expect(await partsHead.offersHideParts()).toBeInTheDocument();
  });

  test('should not hide the parts before the page’s script runs', async () => {
    render(<TestApp at={demosAt(theSlices)}>
      <PartBuiltAheadOfTime tab={Tabs.tables}><PartsLayout/></PartBuiltAheadOfTime>
    </TestApp>);

    expect(await partsHead.offersHideParts()).toBeDisabled();
  });

  test('should say Hide parts controls the panel that holds the parts', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    const folded = await partsHead.panelControlled();

    expect(folded).toContainElement(await partsPanel.list());
  });

  test('should leave focus on Show parts, said as collapsed, after Enter on Hide parts', async () => {
    render(<TestApp at={demosAt(theSlices)}/>);

    await partsHead.enterOnHideParts();

    expect(await partsHead.offersShowParts()).toHaveFocus();
  });

  test('should list the parts once beside a tutorial', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    await partsPanel.find();

    expect(demosPage.entriesLinking(/Widen a column$/)).toHaveLength(1);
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
    const panel = await partsPanel.find();
    const table = await tablesTab.stillTable();

    expect(outOfReadingOrder([panel, title, table])).toEqual([]);
  });

  test('should come before a tutorial’s title and its table', async () => {
    render(<TestApp at={demosAt(sortMenu)}/>);

    const panel = await partsPanel.find();
    const [title] = tablesTab.titles('Order the rows by a measure', 2);
    const table = await aggregations.framedBy('A table that keeps its rows in order');

    expect(outOfReadingOrder([panel, title, table])).toEqual([]);
  });

  test('should leave a part’s table’s exhibit under the part’s own title, not under the parts', async () => {
    render(<TestApp at={demosAt(theStillTable)}/>);

    expect(headingsOver.ranked(await aggregations.findExhibitTitle('The table, standing still')))
      .toBe('Read the market in a table');
  });
});
