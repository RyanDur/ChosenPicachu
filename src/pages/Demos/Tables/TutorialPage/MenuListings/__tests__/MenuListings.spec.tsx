import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

const rowOrderTitle = 'Order the rows by a measure';
const onGitHub = 'https://github.com/RyanDur/ChosenPicachu/blob/main/src';

describe('the code of the part Order the rows by a measure', () => {
  test('says under the React menu what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(rowOrderTitle), listingHeadings.script)))
      .toContainEqual(['The menu, SortMenu', 'Drawn once for each header. The click runs each time the trader chooses.']);
  });

  test('says under the vanilla menu what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(rowOrderTitle), listingHeadings.script)))
      .toContainEqual(['Wires each menu',
        'wire runs once for each menu, when the page’s script starts. choose runs each time the trader chooses.']);
  });

  test('takes the reader from has to the z-index part that teaches it', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.follow('has');

    expect(await demosPage.findTitle('Let’s build this feature')).toBeVisible();
  });

  test('shows the reader who chose the vanilla build its HTML', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(rowOrderTitle))).toContain(listingHeadings.markup);
  });

  test('shows the reader of the React build no HTML listing', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(rowOrderTitle))).not.toContain(listingHeadings.markup);
  });

  test('takes the reader from Maybe to the charts part that teaches it, on the build they chose', async () => {
    const menuPage = demosAt('tables/menu', '?demos-world=vanilla');
    render(<TestApp at={menuPage}/>);

    await tablesTab.follow('Charts part 2');

    expect(await appAddress.movedOnFrom(menuPage)).toBe(`${chartPageAt('open-a-socket')}?demos-world=vanilla`);
  });

  test('takes the reader from the shared menu to the charts part that builds it', async () => {
    const menuPage = demosAt('tables/menu');
    render(<TestApp at={menuPage}/>);

    await tablesTab.follow('Charts part 5');

    expect(await appAddress.movedOnFrom(menuPage)).toBe(chartPageAt('the-workspace'));
  });

  test('takes the reader from the React menu’s popover to the z-index part that teaches it', async () => {
    const menuPage = demosAt('tables/menu');
    render(<TestApp at={menuPage}/>);

    await tablesTab.follow('Why the popover wins');

    expect(await appAddress.movedOnFrom(menuPage)).toBe(demosAt('z-index/why-the-popover-wins'));
  });

  test('takes the reader from the vanilla menu’s popover to the z-index part that teaches it', async () => {
    const menuPage = demosAt('tables/menu', '?demos-world=vanilla');
    render(<TestApp at={menuPage}/>);

    await tablesTab.follow('Why the popover wins');

    expect(await appAddress.movedOnFrom(menuPage)).toBe(demosAt('z-index/why-the-popover-wins', '?demos-world=vanilla'));
  });

  test('links the React build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(rowOrderTitle))).toEqual([
      ['DragSortableTable/model/sorting.ts', `${onGitHub}/components/DragSortableTable/model/sorting.ts`],
      ['DragSortableTable/model/arrangements.ts', `${onGitHub}/components/DragSortableTable/model/arrangements.ts`],
      ['market/lookbacks/cells.ts', `${onGitHub}/components/market/lookbacks/cells.ts`],
      ['market/lookbacks/arrangedView.ts', `${onGitHub}/components/market/lookbacks/arrangedView.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['DragSortableTable/SortMenu.tsx', `${onGitHub}/components/DragSortableTable/SortMenu.tsx`],
      ['DragSortableTable/sortableTable/useMeasuringRef.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useMeasuringRef.ts`],
      ['DragSortableTable/measurement/selfMeasures.ts', `${onGitHub}/components/DragSortableTable/measurement/selfMeasures.ts`],
      ['Menu/Menu.tsx', `${onGitHub}/components/Menu/Menu.tsx`],
      ['OrderedRowsTable/OrderedRowsTable.tsx', `${onGitHub}/pages/Demos/Tables/builds/OrderedRowsTable/OrderedRowsTable.tsx`],
      ['OrderedRowsTable/OrderedRowsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/OrderedRowsTable/OrderedRowsTableBuild.tsx`],
      ['Tables/keptArrangement/useKeptSort.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useKeptSort.ts`],
      ['Tables/keptArrangement/useColumnSort.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnSort.ts`],
      ['Tables/ordering/columnSort.ts', `${onGitHub}/pages/Demos/Tables/ordering/columnSort.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useSortTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useSortTraversal.ts`],
      ['DragSortableTable/DraggableColumn.tsx', `${onGitHub}/components/DragSortableTable/DraggableColumn.tsx`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['DragSortableTable/ColumnHeader.css', `${onGitHub}/components/DragSortableTable/ColumnHeader.css`],
      ['Menu/Menu.css', `${onGitHub}/components/Menu/Menu.css`],
      ['styles/placement.css', `${onGitHub}/styles/placement.css`]
    ]);
  });

  test('links the vanilla build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(rowOrderTitle))).toEqual([
      ['DragSortableTable/model/sorting.ts', `${onGitHub}/components/DragSortableTable/model/sorting.ts`],
      ['DragSortableTable/model/arrangements.ts', `${onGitHub}/components/DragSortableTable/model/arrangements.ts`],
      ['market/lookbacks/cells.ts', `${onGitHub}/components/market/lookbacks/cells.ts`],
      ['market/lookbacks/arrangedView.ts', `${onGitHub}/components/market/lookbacks/arrangedView.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['vanilla/tableBehavior/sortMenus.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/sortMenus.ts`],
      ['vanilla/ordering/orderingBoot.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/ordering/orderingBoot.ts`],
      ['frame/vanilla/dragSortable.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/dragSortable.ts`],
      ['vanilla/tableBehavior/rows.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/rows.ts`],
      ['vanilla/ordering/framedOrdering.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/ordering/framedOrdering.ts`],
      ['Tables/readerChoices/choicesMessage.ts', `${onGitHub}/pages/Demos/Tables/readerChoices/choicesMessage.ts`],
      ['Tables/rowOrder/rowsMovedMessage.ts', `${onGitHub}/pages/Demos/Tables/rowOrder/rowsMovedMessage.ts`],
      ['Tables/ordering/columnSortMessage.ts', `${onGitHub}/pages/Demos/Tables/ordering/columnSortMessage.ts`],
      ['frame/vanilla/framedMenus.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/framedMenus.ts`],
      ['frame/vanilla/framedRows.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/framedRows.ts`],
      ['Tables/tableFacts/rowsFacts.ts', `${onGitHub}/pages/Demos/Tables/tableFacts/rowsFacts.ts`],
      ['Tables/tableFacts/rowsFactsMessage.ts', `${onGitHub}/pages/Demos/Tables/tableFacts/rowsFactsMessage.ts`],
      ['Tables/framesPage.ts', `${onGitHub}/pages/Demos/Tables/framesPage.ts`],
      ['Tables/frame/historyTraversedMessage.ts', `${onGitHub}/pages/Demos/Tables/frame/historyTraversedMessage.ts`],
      ['Tables/ordering/columnSort.ts', `${onGitHub}/pages/Demos/Tables/ordering/columnSort.ts`],
      ['OrderedRowsTable/OrderedRowsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/OrderedRowsTable/OrderedRowsTableBuild.tsx`],
      ['TableFrame/TableFrame.tsx', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/TableFrame.tsx`],
      ['TableFrame/useFrameHearing.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameHearing.ts`],
      ['TableFrame/useFrameTelling.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameTelling.ts`],
      ['Tables/frame/useFrameMessages.ts', `${onGitHub}/pages/Demos/Tables/frame/useFrameMessages.ts`],
      ['Tables/keptArrangement/useColumnSort.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnSort.ts`],
      ['Tables/keptArrangement/useRowOrder.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useRowOrder.ts`],
      ['Tables/rowOrder/rowOrder.ts', `${onGitHub}/pages/Demos/Tables/rowOrder/rowOrder.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useSortTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useSortTraversal.ts`],
      ['Tables/frame/useAddressedChoices.ts', `${onGitHub}/pages/Demos/Tables/frame/useAddressedChoices.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['DragSortableTable/ColumnHeader.css', `${onGitHub}/components/DragSortableTable/ColumnHeader.css`],
      ['Menu/Menu.css', `${onGitHub}/components/Menu/Menu.css`],
      ['styles/placement.css', `${onGitHub}/styles/placement.css`],
      ['OrderedRowsTable/vanilla/ordered-rows-table.html', `${onGitHub}/pages/Demos/Tables/builds/OrderedRowsTable/vanilla/ordered-rows-table.html`]
    ]);
  });
});
