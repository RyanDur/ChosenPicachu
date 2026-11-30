import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {titleAbove} from '@__test_support/title-above';
import {demoPage, demosAt, partsIndex} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {aggregations, tablesTab} from '@pages/Demos/Tables/__test_support';
import {tableTutorials} from '@pages/Demos/Tables/tutorial-pages';

describe('the tables parts list', () => {
  test('should list the three parts that find what the trader asked for, each a link to its page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab().partsIn('What the trader asked for')).toEqual([
      ['Start with the need, and let it pick the element', demosAt('tables/the-need-and-its-clues')],
      ['Sketch a design from the need', demosAt('tables/the-sketch')],
      ['Slice the design into stories', demosAt('tables/the-slices')]
    ]);
  });

  test('should list the six parts that build it, one story to a part, each a link to its page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab().partsIn('Build it, one story to a part')).toEqual([
      ['Read the market in a table', demosAt('tables/the-still-table')],
      ['Watch the market live', demosAt('tables/the-live-table-and-the-store')],
      ['Move a column', demosAt('tables/column')],
      ['Move a row', demosAt('tables/row')],
      ['Order the rows by a measure', demosAt('tables/menu')],
      ['Widen a column', demosAt('tables/resize')]
    ]);
  });

  test('should come after the size line, and before the opening, the dial, the live table and let’s build this feature', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const index = await partsIndex.list();

    expect(outOfReadingOrder([await tablesTab().size(), index, await tablesTab().opening(),
      await tablesTab().worldDial(), aggregations.card(), await demoPage.findTitle('let’s build this feature')]))
      .toEqual([]);
  });

  test('should leave the live table’s exhibit under the tab’s own title, not under the parts', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await partsIndex.find();

    expect(titleAbove(await aggregations.findExhibitTitle())).toBe('Demos Tables');
  });

  test('should say under the tutorial Order the rows by a measure what its part is about', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Order the rows by a measure');

    expect(explanation.saying(entry, tableTutorials.saysOf('menu'))).toBeInTheDocument();
  });
});
