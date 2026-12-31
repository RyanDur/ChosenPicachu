import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

const rowMoveTitle = 'Move a row';
const onGitHub = 'https://github.com/RyanDur/ChosenPicachu/blob/main/src';

describe('the code of the part Move a row', () => {
  test('says under the React grip what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(rowMoveTitle), listingHeadings.script)))
      .toContainEqual(['The grip, RowGrip', 'Runs each time the row is drawn.']);
  });

  test('says under the vanilla grip what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(rowMoveTitle), listingHeadings.script)))
      .toContainEqual(['Wires each grip', 'wire runs once, when the page’s script starts, and gripping once for each grip.']);
  });

  test('shows the reader who chose the vanilla build its HTML', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(rowMoveTitle))).toContain(listingHeadings.markup);
  });

  test('shows the reader of the React build no HTML listing', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(rowMoveTitle))).not.toContain(listingHeadings.markup);
  });

  test('links the React build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(rowMoveTitle))).toEqual([
      ['DragSortableTable/model/arrangements.ts', `${onGitHub}/components/DragSortableTable/model/arrangements.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['market/lookbacks/arrangedView.ts', `${onGitHub}/components/market/lookbacks/arrangedView.ts`],
      ['DragSortableTable/model/pointerLift.ts', `${onGitHub}/components/DragSortableTable/model/pointerLift.ts`],
      ['DragSortableTable/model/survey.ts', `${onGitHub}/components/DragSortableTable/model/survey.ts`],
      ['DragSortableTable/model/travel.ts', `${onGitHub}/components/DragSortableTable/model/travel.ts`],
      ['DragSortableTable/model/arrows.ts', `${onGitHub}/components/DragSortableTable/model/arrows.ts`],
      ['DragSortableTable/model/grip.ts', `${onGitHub}/components/DragSortableTable/model/grip.ts`],
      ['DragSortableTable/model/drags.ts', `${onGitHub}/components/DragSortableTable/model/drags.ts`],
      ['RowGrip/RowGrip.tsx', `${onGitHub}/components/DragSortableTable/RowHeader/RowGrip/RowGrip.tsx`],
      ['RowHeader/RowHeader.tsx', `${onGitHub}/components/DragSortableTable/RowHeader/RowHeader.tsx`],
      ['DragSortableTable/sortableTable/useMeasuringRef.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useMeasuringRef.ts`],
      ['DragSortableTable/sortableTable/useTableMeasures.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useTableMeasures.ts`],
      ['DragSortableTable/measurement/selfMeasures.ts', `${onGitHub}/components/DragSortableTable/measurement/selfMeasures.ts`],
      ['DragSortableTable/measurement/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measurement/ownSizes.ts`],
      ['DragSortableTable/model/measures.ts', `${onGitHub}/components/DragSortableTable/model/measures.ts`],
      ['DragSortableTable/Table.tsx', `${onGitHub}/components/DragSortableTable/Table.tsx`],
      ['DragSortableTable/Body.tsx', `${onGitHub}/components/DragSortableTable/Body.tsx`],
      ['ArrangedRowsTable/ArrangedRowsTable.tsx', `${onGitHub}/pages/Demos/Tables/builds/ArrangedRowsTable/ArrangedRowsTable.tsx`],
      ['ArrangedRowsTable/ArrangedRowsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/ArrangedRowsTable/ArrangedRowsTableBuild.tsx`],
      ['Tables/keptArrangement/useKeptRows.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useKeptRows.ts`],
      ['Tables/keptArrangement/useRowOrder.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useRowOrder.ts`],
      ['Tables/rowOrder/rowOrder.ts', `${onGitHub}/pages/Demos/Tables/rowOrder/rowOrder.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useReaderArrival.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useReaderArrival.ts`],
      ['Tables/keptArrangement/useRowTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useRowTraversal.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['RowGrip/RowGrip.css', `${onGitHub}/components/DragSortableTable/RowHeader/RowGrip/RowGrip.css`],
      ['DragSortableTable/SortableTable.css', `${onGitHub}/components/DragSortableTable/SortableTable.css`]
    ]);
  });

  test('links the vanilla build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(rowMoveTitle))).toEqual([
      ['DragSortableTable/model/arrangements.ts', `${onGitHub}/components/DragSortableTable/model/arrangements.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['market/lookbacks/arrangedView.ts', `${onGitHub}/components/market/lookbacks/arrangedView.ts`],
      ['DragSortableTable/model/pointerLift.ts', `${onGitHub}/components/DragSortableTable/model/pointerLift.ts`],
      ['DragSortableTable/model/survey.ts', `${onGitHub}/components/DragSortableTable/model/survey.ts`],
      ['DragSortableTable/model/travel.ts', `${onGitHub}/components/DragSortableTable/model/travel.ts`],
      ['DragSortableTable/model/arrows.ts', `${onGitHub}/components/DragSortableTable/model/arrows.ts`],
      ['DragSortableTable/model/grip.ts', `${onGitHub}/components/DragSortableTable/model/grip.ts`],
      ['DragSortableTable/model/drags.ts', `${onGitHub}/components/DragSortableTable/model/drags.ts`],
      ['DragSortableTable/measurement/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measurement/ownSizes.ts`],
      ['vanilla/tableBehavior/namedSizes.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/namedSizes.ts`],
      ['vanilla/tableBehavior/surveyedTable.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/surveyedTable.ts`],
      ['vanilla/tableMoves/rowGrip.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/rowGrip.ts`],
      ['vanilla/tableMoves/carry.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/carry.ts`],
      ['vanilla/tableMoves/rowMoves.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/rowMoves.ts`],
      ['vanilla/tableMoves/cellMotion.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/cellMotion.ts`],
      ['frame/vanilla/dragSortable.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/dragSortable.ts`],
      ['ArrangedRowsTable/vanilla/boot.ts', `${onGitHub}/pages/Demos/Tables/builds/ArrangedRowsTable/vanilla/boot.ts`],
      ['frame/vanilla/lookbackKey.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/lookbackKey.ts`],
      ['vanilla/tableBehavior/rows.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/rows.ts`],
      ['vanilla/tableBehavior/focusKeeper.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/focusKeeper.ts`],
      ['frame/vanilla/framedRowOrder.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/framedRowOrder.ts`],
      ['frame/vanilla/framedRows.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/framedRows.ts`],
      ['Tables/tableFacts/rowsFacts.ts', `${onGitHub}/pages/Demos/Tables/tableFacts/rowsFacts.ts`],
      ['Tables/tableFacts/rowsFactsMessage.ts', `${onGitHub}/pages/Demos/Tables/tableFacts/rowsFactsMessage.ts`],
      ['Tables/framesPage.ts', `${onGitHub}/pages/Demos/Tables/framesPage.ts`],
      ['Tables/rowOrder/chosenRows.ts', `${onGitHub}/pages/Demos/Tables/rowOrder/chosenRows.ts`],
      ['Tables/rowOrder/rowsMovedMessage.ts', `${onGitHub}/pages/Demos/Tables/rowOrder/rowsMovedMessage.ts`],
      ['ArrangedRowsTable/ArrangedRowsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/ArrangedRowsTable/ArrangedRowsTableBuild.tsx`],
      ['TableFrame/TableFrame.tsx', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/TableFrame.tsx`],
      ['TableFrame/useFrameHearing.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameHearing.ts`],
      ['TableFrame/useFrameTelling.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameTelling.ts`],
      ['Tables/frame/useFrameMessages.ts', `${onGitHub}/pages/Demos/Tables/frame/useFrameMessages.ts`],
      ['Tables/keptArrangement/useRowOrder.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useRowOrder.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useRowTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useRowTraversal.ts`],
      ['Tables/frame/useAddressedChoices.ts', `${onGitHub}/pages/Demos/Tables/frame/useAddressedChoices.ts`],
      ['Tables/rowOrder/rowOrder.ts', `${onGitHub}/pages/Demos/Tables/rowOrder/rowOrder.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['RowGrip/RowGrip.css', `${onGitHub}/components/DragSortableTable/RowHeader/RowGrip/RowGrip.css`],
      ['DragSortableTable/SortableTable.css', `${onGitHub}/components/DragSortableTable/SortableTable.css`],
      ['ArrangedRowsTable/vanilla/arranged-rows-table.html', `${onGitHub}/pages/Demos/Tables/builds/ArrangedRowsTable/vanilla/arranged-rows-table.html`]
    ]);
  });
});
