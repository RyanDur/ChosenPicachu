import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demoPage, demosAt} from '@pages/Demos/__test_support';
import {listingHeadings} from '@pages/Demos/Recipe';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

const orderingTheRows = 'Order the rows by a measure';
const onGitHub = 'https://github.com/RyanDur/ChosenPicachu/blob/main/src';

describe('the code of the part Order the rows by a measure', () => {
  test('says under the React menu what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demoPage.part(orderingTheRows), listingHeadings.script)))
      .toContainEqual(['The menu, SortMenu', 'Drawn once for each header. The click runs each time the trader chooses.']);
  });

  test('says under the vanilla menu what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demoPage.part(orderingTheRows), listingHeadings.script)))
      .toContainEqual(['Wires each menu',
        'wire runs once for each menu, when the page’s script starts. choose runs each time the trader chooses.']);
  });

  test('shows the reader who chose the vanilla build its HTML', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.headings(demoPage.part(orderingTheRows))).toContain(listingHeadings.markup);
  });

  test('shows the reader of the React build no HTML listing', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.place();

    expect(listings.headings(demoPage.part(orderingTheRows))).not.toContain(listingHeadings.markup);
  });

  test('takes the reader from Maybe to the charts part that teaches it, on the build they chose', async () => {
    const thePage = demosAt('tables/menu', '?demos-world=vanilla');
    render(<TestApp at={thePage}/>);

    await tablesTab.follow('Charts part 2');

    expect(await appAddress.movedOnFrom(thePage)).toBe(`${chartPageAt('open-a-socket')}?demos-world=vanilla`);
  });

  test('takes the reader from the shared menu to the charts part that builds it', async () => {
    const thePage = demosAt('tables/menu');
    render(<TestApp at={thePage}/>);

    await tablesTab.follow('Charts part 5');

    expect(await appAddress.movedOnFrom(thePage)).toBe(chartPageAt('the-workspace'));
  });

  test('takes the reader from the React menu’s popover to the z-index part that teaches it', async () => {
    const thePage = demosAt('tables/menu');
    render(<TestApp at={thePage}/>);

    await tablesTab.follow('Why the popover wins');

    expect(await appAddress.movedOnFrom(thePage)).toBe(demosAt('z-index/why-the-popover-wins'));
  });

  test('takes the reader from the vanilla menu’s popover to the z-index part that teaches it', async () => {
    const thePage = demosAt('tables/menu', '?demos-world=vanilla');
    render(<TestApp at={thePage}/>);

    await tablesTab.follow('Why the popover wins');

    expect(await appAddress.movedOnFrom(thePage)).toBe(demosAt('z-index/why-the-popover-wins', '?demos-world=vanilla'));
  });

  test('links the React build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demoPage.part(orderingTheRows))).toEqual([
      ['DragSortableTable/model/sorting.ts', `${onGitHub}/components/DragSortableTable/model/sorting.ts`],
      ['DragSortableTable/model/arrangement.ts', `${onGitHub}/components/DragSortableTable/model/arrangement.ts`],
      ['Market/cells.ts', `${onGitHub}/pages/Demos/Market/cells.ts`],
      ['Market/arrangedView.ts', `${onGitHub}/pages/Demos/Market/arrangedView.ts`],
      ['Market/marketReads.ts', `${onGitHub}/pages/Demos/Market/marketReads.ts`],
      ['DragSortableTable/SortMenu.tsx', `${onGitHub}/components/DragSortableTable/SortMenu.tsx`],
      ['DragSortableTable/useSelfMeasured.ts', `${onGitHub}/components/DragSortableTable/useSelfMeasured.ts`],
      ['DragSortableTable/measuring/selfMeasures.ts', `${onGitHub}/components/DragSortableTable/measuring/selfMeasures.ts`],
      ['Menu/Menu.tsx', `${onGitHub}/components/Menu/Menu.tsx`],
      ['Menu/Entry.tsx', `${onGitHub}/components/Menu/Entry.tsx`],
      ['Menu/Item.tsx', `${onGitHub}/components/Menu/Item.tsx`],
      ['OrderedRowsTable/OrderedRowsTable.tsx', `${onGitHub}/pages/Demos/Tables/Builds/OrderedRowsTable/OrderedRowsTable.tsx`],
      ['Tables/OrderedRowsTableInItsWorld.tsx', `${onGitHub}/pages/Demos/Tables/OrderedRowsTableInItsWorld.tsx`],
      ['Tables/useOrderingKept.ts', `${onGitHub}/pages/Demos/Tables/useOrderingKept.ts`],
      ['Tables/useOrderedBy.ts', `${onGitHub}/pages/Demos/Tables/useOrderedBy.ts`],
      ['Tables/orderedBy.ts', `${onGitHub}/pages/Demos/Tables/orderedBy.ts`],
      ['Tables/useOrderingTraversed.ts', `${onGitHub}/pages/Demos/Tables/useOrderingTraversed.ts`],
      ['DragSortableTable/DraggableColumn.tsx', `${onGitHub}/components/DragSortableTable/DraggableColumn.tsx`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['DragSortableTable/Header.css', `${onGitHub}/components/DragSortableTable/Header.css`],
      ['Menu/Menu.css', `${onGitHub}/components/Menu/Menu.css`],
      ['styles/placement.css', `${onGitHub}/styles/placement.css`]
    ]);
  });

  test('links the vanilla build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demoPage.part(orderingTheRows))).toEqual([
      ['DragSortableTable/model/sorting.ts', `${onGitHub}/components/DragSortableTable/model/sorting.ts`],
      ['DragSortableTable/model/arrangement.ts', `${onGitHub}/components/DragSortableTable/model/arrangement.ts`],
      ['Market/cells.ts', `${onGitHub}/pages/Demos/Market/cells.ts`],
      ['Market/arrangedView.ts', `${onGitHub}/pages/Demos/Market/arrangedView.ts`],
      ['Market/marketReads.ts', `${onGitHub}/pages/Demos/Market/marketReads.ts`],
      ['Vanilla/table/menus.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/menus.ts`],
      ['Vanilla/ordering/orderingBoot.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/ordering/orderingBoot.ts`],
      ['Vanilla/Eager.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/Eager.ts`],
      ['Vanilla/table/rows.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/rows.ts`],
      ['Vanilla/ordering/framedOrdering.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/ordering/framedOrdering.ts`],
      ['Tables/orderedByMessage.ts', `${onGitHub}/pages/Demos/Tables/orderedByMessage.ts`],
      ['Vanilla/framedMenus.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/framedMenus.ts`],
      ['Tables/historyTraversedMessage.ts', `${onGitHub}/pages/Demos/Tables/historyTraversedMessage.ts`],
      ['Tables/orderedBy.ts', `${onGitHub}/pages/Demos/Tables/orderedBy.ts`],
      ['Tables/OrderedRowsTableInItsWorld.tsx', `${onGitHub}/pages/Demos/Tables/OrderedRowsTableInItsWorld.tsx`],
      ['Frame/TableFrame.tsx', `${onGitHub}/pages/Demos/Tables/Frame/TableFrame.tsx`],
      ['Tables/useOrderedBy.ts', `${onGitHub}/pages/Demos/Tables/useOrderedBy.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['DragSortableTable/Header.css', `${onGitHub}/components/DragSortableTable/Header.css`],
      ['Menu/Menu.css', `${onGitHub}/components/Menu/Menu.css`],
      ['styles/placement.css', `${onGitHub}/styles/placement.css`],
      ['Vanilla/ordered-rows-table.html', `${onGitHub}/pages/Demos/Tables/Builds/OrderedRowsTable/Vanilla/ordered-rows-table.html`]
    ]);
  });
});
