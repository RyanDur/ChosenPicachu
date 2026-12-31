import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

const columnWidthTitle = 'Widen a column';
const onGitHub = 'https://github.com/RyanDur/ChosenPicachu/blob/main/src';

describe('the code of the part Widen a column', () => {
  test('says under the React handle what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(columnWidthTitle), listingHeadings.script)))
      .toContainEqual(['The handle, ResizeHandle',
        'Drawn once for each header. The listeners run on focus, press, move, release and key, and the check runs ' +
        'each time the columns change places.']);
  });

  test('says under the vanilla handle what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(columnWidthTitle), listingHeadings.script)))
      .toContainEqual(['Wires each handle', 'resizing runs once for each handle, when the page’s script starts.']);
  });

  test('shows the reader who chose the vanilla build its HTML', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(columnWidthTitle))).toContain(listingHeadings.markup);
  });

  test('says the table’s reducer is made of four, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(columnWidthTitle), listingHeadings.script)))
      .toContainEqual(['The table’s reducer, made of four', 'Runs on every action the table’s store is sent.']);
  });

  test('shows the reader of the React build no HTML listing', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(columnWidthTitle))).not.toContain(listingHeadings.markup);
  });

  test('links the React build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(columnWidthTitle))).toEqual([
      ['DragSortableTable/model/shares.ts', `${onGitHub}/components/DragSortableTable/model/shares.ts`],
      ['DragSortableTable/model/measures.ts', `${onGitHub}/components/DragSortableTable/model/measures.ts`],
      ['DragSortableTable/measurement/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measurement/ownSizes.ts`],
      ['DragSortableTable/model/heldWidths.ts', `${onGitHub}/components/DragSortableTable/model/heldWidths.ts`],
      ['DragSortableTable/model/columnResizes.ts', `${onGitHub}/components/DragSortableTable/model/columnResizes.ts`],
      ['DragSortableTable/model/reducer.ts', `${onGitHub}/components/DragSortableTable/model/reducer.ts`],
      ['components/store/reducers.ts', `${onGitHub}/components/store/reducers.ts`],
      ['components/modifierKeys.ts', `${onGitHub}/components/modifierKeys.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['ResizeHandle/ResizeHandle.tsx', `${onGitHub}/components/DragSortableTable/ResizeHandle/ResizeHandle.tsx`],
      ['DragSortableTable/measurement/selfMeasures.ts', `${onGitHub}/components/DragSortableTable/measurement/selfMeasures.ts`],
      ['DragSortableTable/sortableTable/useMeasuringRef.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useMeasuringRef.ts`],
      ['DragSortableTable/sortableTable/useTableMeasures.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useTableMeasures.ts`],
      ['DragSortableTable/sortableTable/useArrangedTable.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useArrangedTable.ts`],
      ['DragSortableTable/SortMenu.tsx', `${onGitHub}/components/DragSortableTable/SortMenu.tsx`],
      ['ResizeHandle/resizeDispatch.ts', `${onGitHub}/components/DragSortableTable/ResizeHandle/resizeDispatch.ts`],
      ['ResizeHandle/useResizeDispatch.ts', `${onGitHub}/components/DragSortableTable/ResizeHandle/useResizeDispatch.ts`],
      ['WidenedColumnsTable/useKeptShares.ts', `${onGitHub}/pages/Demos/Tables/builds/WidenedColumnsTable/useKeptShares.ts`],
      ['Tables/keptArrangement/useColumnShares.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnShares.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useReaderArrival.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useReaderArrival.ts`],
      ['Tables/keptArrangement/useShareTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useShareTraversal.ts`],
      ['Tables/columnShares/columnShares.ts', `${onGitHub}/pages/Demos/Tables/columnShares/columnShares.ts`],
      ['WidenedColumnsTable/WidenedColumnsTable.tsx', `${onGitHub}/pages/Demos/Tables/builds/WidenedColumnsTable/WidenedColumnsTable.tsx`],
      ['WidenedColumnsTable/WidenedColumnsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/WidenedColumnsTable/WidenedColumnsTableBuild.tsx`],
      ['DragSortableTable/DraggableColumn.tsx', `${onGitHub}/components/DragSortableTable/DraggableColumn.tsx`],
      ['DragSortableTable/Column.tsx', `${onGitHub}/components/DragSortableTable/Column.tsx`],
      ['DragSortableTable/model/looks.ts', `${onGitHub}/components/DragSortableTable/model/looks.ts`],
      ['DragSortableTable/Table.css', `${onGitHub}/components/DragSortableTable/Table.css`],
      ['Tables/builds/TableBuild.css', `${onGitHub}/pages/Demos/Tables/builds/TableBuild.css`]
    ]);
  });

  test('links the vanilla build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(columnWidthTitle))).toEqual([
      ['DragSortableTable/model/shares.ts', `${onGitHub}/components/DragSortableTable/model/shares.ts`],
      ['DragSortableTable/model/measures.ts', `${onGitHub}/components/DragSortableTable/model/measures.ts`],
      ['DragSortableTable/measurement/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measurement/ownSizes.ts`],
      ['DragSortableTable/model/heldWidths.ts', `${onGitHub}/components/DragSortableTable/model/heldWidths.ts`],
      ['DragSortableTable/model/columnResizes.ts', `${onGitHub}/components/DragSortableTable/model/columnResizes.ts`],
      ['DragSortableTable/model/reducer.ts', `${onGitHub}/components/DragSortableTable/model/reducer.ts`],
      ['components/store/reducers.ts', `${onGitHub}/components/store/reducers.ts`],
      ['components/modifierKeys.ts', `${onGitHub}/components/modifierKeys.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['vanilla/tableBehavior/resizeHandle.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/resizeHandle.ts`],
      ['vanilla/tableBehavior/namedSizes.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/namedSizes.ts`],
      ['vanilla/tableBehavior/measuredTable.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/measuredTable.ts`],
      ['vanilla/tableBehavior/headerShares.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/headerShares.ts`],
      ['vanilla/tableBehavior/wireParts.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/wireParts.ts`],
      ['frame/vanilla/dragSortable.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/dragSortable.ts`],
      ['frame/vanilla/framedShares.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/framedShares.ts`],
      ['Tables/framesPage.ts', `${onGitHub}/pages/Demos/Tables/framesPage.ts`],
      ['Tables/columnShares/chosenShares.ts', `${onGitHub}/pages/Demos/Tables/columnShares/chosenShares.ts`],
      ['Tables/columnShares/columnsResizedMessage.ts', `${onGitHub}/pages/Demos/Tables/columnShares/columnsResizedMessage.ts`],
      ['Tables/columnShares/sharesForgottenMessage.ts', `${onGitHub}/pages/Demos/Tables/columnShares/sharesForgottenMessage.ts`],
      ['Tables/columnShares/columnShares.ts', `${onGitHub}/pages/Demos/Tables/columnShares/columnShares.ts`],
      ['WidenedColumnsTable/WidenedColumnsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/WidenedColumnsTable/WidenedColumnsTableBuild.tsx`],
      ['TableFrame/TableFrame.tsx', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/TableFrame.tsx`],
      ['TableFrame/useFrameHearing.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameHearing.ts`],
      ['TableFrame/useFrameTelling.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameTelling.ts`],
      ['Tables/frame/useFrameMessages.ts', `${onGitHub}/pages/Demos/Tables/frame/useFrameMessages.ts`],
      ['Tables/keptArrangement/useColumnShares.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnShares.ts`],
      ['Tables/keptArrangement/useColumnSort.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnSort.ts`],
      ['Tables/ordering/columnSort.ts', `${onGitHub}/pages/Demos/Tables/ordering/columnSort.ts`],
      ['Tables/keptArrangement/useRowOrder.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useRowOrder.ts`],
      ['Tables/rowOrder/rowOrder.ts', `${onGitHub}/pages/Demos/Tables/rowOrder/rowOrder.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useShareTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useShareTraversal.ts`],
      ['Tables/frame/useAddressedChoices.ts', `${onGitHub}/pages/Demos/Tables/frame/useAddressedChoices.ts`],
      ['DragSortableTable/Table.css', `${onGitHub}/components/DragSortableTable/Table.css`],
      ['Tables/builds/TableBuild.css', `${onGitHub}/pages/Demos/Tables/builds/TableBuild.css`],
      ['WidenedColumnsTable/vanilla/widened-columns-table.html', `${onGitHub}/pages/Demos/Tables/builds/WidenedColumnsTable/vanilla/widened-columns-table.html`]
    ]);
  });
});
