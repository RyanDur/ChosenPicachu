import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {listingHeadings} from '@pages/Demos/Recipe';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

const wideningAColumn = 'Widen a column';
const onGitHub = 'https://github.com/RyanDur/ChosenPicachu/blob/main/src';

describe('the code of the part Widen a column', () => {
  test('says under the React handle what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demoPage.part(wideningAColumn), listingHeadings.script)))
      .toContainEqual(['The handle, ResizeHandle',
        'Drawn once for each header. The listeners run on focus, press, move, release and key, and the check runs ' +
        'each time the columns change places.']);
  });

  test('says under the vanilla handle what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demoPage.part(wideningAColumn), listingHeadings.script)))
      .toContainEqual(['Wires each handle', 'resizing runs once for each handle, when the page’s script starts.']);
  });

  test('shows the reader who chose the vanilla build its HTML', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.headings(demoPage.part(wideningAColumn))).toContain(listingHeadings.markup);
  });

  test('says the table’s reducer is made of four, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demoPage.part(wideningAColumn), listingHeadings.script)))
      .toContainEqual(['The table’s reducer, made of four', 'Runs on every action the table’s store is sent.']);
  });

  test('shows the reader of the React build no HTML listing', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.headings(demoPage.part(wideningAColumn))).not.toContain(listingHeadings.markup);
  });

  test('links the React build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demoPage.part(wideningAColumn))).toEqual([
      ['DragSortableTable/model/shares.ts', `${onGitHub}/components/DragSortableTable/model/shares.ts`],
      ['DragSortableTable/model/measures.ts', `${onGitHub}/components/DragSortableTable/model/measures.ts`],
      ['DragSortableTable/measuring/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measuring/ownSizes.ts`],
      ['DragSortableTable/model/table-state.ts', `${onGitHub}/components/DragSortableTable/model/table-state.ts`],
      ['DragSortableTable/model/reducer.ts', `${onGitHub}/components/DragSortableTable/model/reducer.ts`],
      ['components/store/reducers.ts', `${onGitHub}/components/store/reducers.ts`],
      ['components/modifiers.ts', `${onGitHub}/components/modifiers.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['DragSortableTable/ResizeHandle.tsx', `${onGitHub}/components/DragSortableTable/ResizeHandle.tsx`],
      ['DragSortableTable/measuring/selfMeasures.ts', `${onGitHub}/components/DragSortableTable/measuring/selfMeasures.ts`],
      ['DragSortableTable/useSelfMeasured.ts', `${onGitHub}/components/DragSortableTable/useSelfMeasured.ts`],
      ['DragSortableTable/useTableMeasures.ts', `${onGitHub}/components/DragSortableTable/useTableMeasures.ts`],
      ['DragSortableTable/useDragSortable.ts', `${onGitHub}/components/DragSortableTable/useDragSortable.ts`],
      ['DragSortableTable/SortMenu.tsx', `${onGitHub}/components/DragSortableTable/SortMenu.tsx`],
      ['DragSortableTable/resizeDispatch.ts', `${onGitHub}/components/DragSortableTable/resizeDispatch.ts`],
      ['DragSortableTable/useResizeDispatch.ts', `${onGitHub}/components/DragSortableTable/useResizeDispatch.ts`],
      ['Tables/useSharesKept.ts', `${onGitHub}/pages/Demos/Tables/useSharesKept.ts`],
      ['Tables/useColumnShares.ts', `${onGitHub}/pages/Demos/Tables/useColumnShares.ts`],
      ['Tables/useSharesTraversed.ts', `${onGitHub}/pages/Demos/Tables/useSharesTraversed.ts`],
      ['Tables/columnShares.ts', `${onGitHub}/pages/Demos/Tables/columnShares.ts`],
      ['WidenedColumnsTable/WidenedColumnsTable.tsx', `${onGitHub}/pages/Demos/Tables/Builds/WidenedColumnsTable/WidenedColumnsTable.tsx`],
      ['Tables/WidenedColumnsTableInItsWorld.tsx', `${onGitHub}/pages/Demos/Tables/WidenedColumnsTableInItsWorld.tsx`],
      ['DragSortableTable/DraggableColumn.tsx', `${onGitHub}/components/DragSortableTable/DraggableColumn.tsx`],
      ['DragSortableTable/Column.tsx', `${onGitHub}/components/DragSortableTable/Column.tsx`],
      ['DragSortableTable/model/looks.ts', `${onGitHub}/components/DragSortableTable/model/looks.ts`],
      ['DragSortableTable/Table.css', `${onGitHub}/components/DragSortableTable/Table.css`],
      ['Builds/still-table.css', `${onGitHub}/pages/Demos/Tables/Builds/still-table.css`]
    ]);
  });

  test('links the vanilla build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demoPage.part(wideningAColumn))).toEqual([
      ['DragSortableTable/model/shares.ts', `${onGitHub}/components/DragSortableTable/model/shares.ts`],
      ['DragSortableTable/model/measures.ts', `${onGitHub}/components/DragSortableTable/model/measures.ts`],
      ['DragSortableTable/measuring/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measuring/ownSizes.ts`],
      ['DragSortableTable/model/table-state.ts', `${onGitHub}/components/DragSortableTable/model/table-state.ts`],
      ['DragSortableTable/model/reducer.ts', `${onGitHub}/components/DragSortableTable/model/reducer.ts`],
      ['components/store/reducers.ts', `${onGitHub}/components/store/reducers.ts`],
      ['components/modifiers.ts', `${onGitHub}/components/modifiers.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['Vanilla/table/handle.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/handle.ts`],
      ['Vanilla/table/byName.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/byName.ts`],
      ['Vanilla/table/measuredTable.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/measuredTable.ts`],
      ['Vanilla/table/resize.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/resize.ts`],
      ['Vanilla/table/parts.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/parts.ts`],
      ['Vanilla/Eager.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/Eager.ts`],
      ['Vanilla/framedShares.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/framedShares.ts`],
      ['Tables/chosenShares.ts', `${onGitHub}/pages/Demos/Tables/chosenShares.ts`],
      ['Tables/columnsResizedMessage.ts', `${onGitHub}/pages/Demos/Tables/columnsResizedMessage.ts`],
      ['Tables/sharesForgottenMessage.ts', `${onGitHub}/pages/Demos/Tables/sharesForgottenMessage.ts`],
      ['Tables/columnShares.ts', `${onGitHub}/pages/Demos/Tables/columnShares.ts`],
      ['Tables/WidenedColumnsTableInItsWorld.tsx', `${onGitHub}/pages/Demos/Tables/WidenedColumnsTableInItsWorld.tsx`],
      ['Frame/TableFrame.tsx', `${onGitHub}/pages/Demos/Tables/Frame/TableFrame.tsx`],
      ['Tables/useColumnShares.ts', `${onGitHub}/pages/Demos/Tables/useColumnShares.ts`],
      ['DragSortableTable/Table.css', `${onGitHub}/components/DragSortableTable/Table.css`],
      ['Builds/still-table.css', `${onGitHub}/pages/Demos/Tables/Builds/still-table.css`],
      ['Vanilla/widened-columns-table.html', `${onGitHub}/pages/Demos/Tables/Builds/WidenedColumnsTable/Vanilla/widened-columns-table.html`]
    ]);
  });
});
