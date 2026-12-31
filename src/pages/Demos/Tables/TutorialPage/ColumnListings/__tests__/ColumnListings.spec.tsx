import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

const columnMoveTitle = 'Move a column';
const onGitHub = 'https://github.com/RyanDur/ChosenPicachu/blob/main/src';
const htmlListing = 'HTML · under each piece, what it means and when it changes';

describe('the code of the part Move a column', () => {
  test('shows the reader who chose the vanilla build its HTML', async () => {
    render(<TestApp at={demosAt('tables/column', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(columnMoveTitle))).toContain(htmlListing);
  });

  test('takes the React reader from Maybe to the charts’ open a socket part, where it is taught', async () => {
    render(<TestApp at={demosAt('tables/column')}/>);

    await tablesTab.follow('Maybe');

    expect(await appAddress.movedOnFrom(demosAt('tables/column'))).toBe(chartPageAt('open-a-socket'));
  });

  test('takes the vanilla reader from Maybe to the charts’ open a socket part, where it is taught', async () => {
    render(<TestApp at={demosAt('tables/column', '?demos-world=vanilla')}/>);

    await tablesTab.follow('Maybe');

    expect(await appAddress.movedOnFrom(demosAt('tables/column', '?demos-world=vanilla'))).toBe(`${chartPageAt('open-a-socket')}?demos-world=vanilla`);
  });

  test('takes the React reader from unions.caseOf to the charts part that defines it', async () => {
    const columnPage = demosAt('tables/column');
    render(<TestApp at={columnPage}/>);

    await tablesTab.follow('unions.caseOf');

    expect(await appAddress.movedOnFrom(columnPage)).toBe(chartPageAt('the-workspace'));
  });

  test('takes the vanilla reader from unions.caseOf to the charts part that defines it', async () => {
    const columnPage = demosAt('tables/column', '?demos-world=vanilla');
    render(<TestApp at={columnPage}/>);

    await tablesTab.follow('unions.caseOf');

    expect(await appAddress.movedOnFrom(columnPage)).toBe(`${chartPageAt('the-workspace')}?demos-world=vanilla`);
  });

  test('shows the reader of the React build no HTML listing', async () => {
    render(<TestApp at={demosAt('tables/column')}/>);

    await tablesTab.place();

    expect(listings.headings(demosPage.part(columnMoveTitle))).not.toContain(htmlListing);
  });

  test('links the React build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/column')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(columnMoveTitle))).toEqual([
      ['DragSortableTable/model/arrangements.ts', `${onGitHub}/components/DragSortableTable/model/arrangements.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['DragSortableTable/model/pointerLift.ts', `${onGitHub}/components/DragSortableTable/model/pointerLift.ts`],
      ['DragSortableTable/model/survey.ts', `${onGitHub}/components/DragSortableTable/model/survey.ts`],
      ['DragSortableTable/model/travel.ts', `${onGitHub}/components/DragSortableTable/model/travel.ts`],
      ['DragSortableTable/model/arrows.ts', `${onGitHub}/components/DragSortableTable/model/arrows.ts`],
      ['DragSortableTable/Table.tsx', `${onGitHub}/components/DragSortableTable/Table.tsx`],
      ['DragSortableTable/measurement/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measurement/ownSizes.ts`],
      ['DragSortableTable/model/measures.ts', `${onGitHub}/components/DragSortableTable/model/measures.ts`],
      ['DragSortableTable/DraggableColumn.tsx', `${onGitHub}/components/DragSortableTable/DraggableColumn.tsx`],
      ['DragSortableTable/measurement/selfMeasures.ts', `${onGitHub}/components/DragSortableTable/measurement/selfMeasures.ts`],
      ['DragSortableTable/sortableTable/useMeasuringRef.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useMeasuringRef.ts`],
      ['DragSortableTable/sortableTable/useTableMeasures.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useTableMeasures.ts`],
      ['DragSortableTable/sortableTable/useTableNow.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useTableNow.ts`],
      ['DragSortableTable/sortableTable/useArrangedTable.ts', `${onGitHub}/components/DragSortableTable/sortableTable/useArrangedTable.ts`],
      ['DragSortableTable/model/drags.ts', `${onGitHub}/components/DragSortableTable/model/drags.ts`],
      ['DragSortableTable/model/traces.ts', `${onGitHub}/components/DragSortableTable/model/traces.ts`],
      ['DragSortableTable/model/tableState.ts', `${onGitHub}/components/DragSortableTable/model/tableState.ts`],
      ['DragSortableTable/model/reducer.ts', `${onGitHub}/components/DragSortableTable/model/reducer.ts`],
      ['DragSortableTable/model/moves.ts', `${onGitHub}/components/DragSortableTable/model/moves.ts`],
      ['ArrangedColumnsTable/ArrangedColumnsTable.tsx', `${onGitHub}/pages/Demos/Tables/builds/ArrangedColumnsTable/ArrangedColumnsTable.tsx`],
      ['ArrangedColumnsTable/ArrangedColumnsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/ArrangedColumnsTable/ArrangedColumnsTableBuild.tsx`],
      ['Tables/keptArrangement/useKeptColumns.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useKeptColumns.ts`],
      ['Tables/keptArrangement/useColumnOrder.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnOrder.ts`],
      ['Tables/columnOrder/columnOrder.ts', `${onGitHub}/pages/Demos/Tables/columnOrder/columnOrder.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useReaderArrival.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useReaderArrival.ts`],
      ['Tables/keptArrangement/useColumnTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnTraversal.ts`],
      ['DragSortableTable/Row.tsx', `${onGitHub}/components/DragSortableTable/Row.tsx`],
      ['DragSortableTable/Headers.tsx', `${onGitHub}/components/DragSortableTable/Headers.tsx`],
      ['DragSortableTable/namedCells.ts', `${onGitHub}/components/DragSortableTable/namedCells.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['DragSortableTable/SortableTable.css', `${onGitHub}/components/DragSortableTable/SortableTable.css`],
      ['Tables/builds/TableBuild.css', `${onGitHub}/pages/Demos/Tables/builds/TableBuild.css`],
      ['Tables/TableRoom.css', `${onGitHub}/pages/Demos/Tables/TableRoom.css`],
      ['Tables/builds/TickedCell.css', `${onGitHub}/pages/Demos/Tables/builds/TickedCell.css`]
    ]);
  });

  test('links the vanilla build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/column', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demosPage.part(columnMoveTitle))).toEqual([
      ['DragSortableTable/model/arrangements.ts', `${onGitHub}/components/DragSortableTable/model/arrangements.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['DragSortableTable/model/pointerLift.ts', `${onGitHub}/components/DragSortableTable/model/pointerLift.ts`],
      ['DragSortableTable/model/survey.ts', `${onGitHub}/components/DragSortableTable/model/survey.ts`],
      ['DragSortableTable/model/travel.ts', `${onGitHub}/components/DragSortableTable/model/travel.ts`],
      ['DragSortableTable/model/arrows.ts', `${onGitHub}/components/DragSortableTable/model/arrows.ts`],
      ['DragSortableTable/measurement/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measurement/ownSizes.ts`],
      ['vanilla/tableBehavior/namedSizes.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/namedSizes.ts`],
      ['vanilla/tableBehavior/surveyedTable.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/surveyedTable.ts`],
      ['DragSortableTable/model/reducer.ts', `${onGitHub}/components/DragSortableTable/model/reducer.ts`],
      ['DragSortableTable/model/moves.ts', `${onGitHub}/components/DragSortableTable/model/moves.ts`],
      ['DragSortableTable/model/drags.ts', `${onGitHub}/components/DragSortableTable/model/drags.ts`],
      ['DragSortableTable/model/traces.ts', `${onGitHub}/components/DragSortableTable/model/traces.ts`],
      ['DragSortableTable/model/tableState.ts', `${onGitHub}/components/DragSortableTable/model/tableState.ts`],
      ['frame/vanilla/dragSortable.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/dragSortable.ts`],
      ['vanilla/tableMoves/columnGrip.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/columnGrip.ts`],
      ['vanilla/tableMoves/carry.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/carry.ts`],
      ['vanilla/tableMoves/columnMoves.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/columnMoves.ts`],
      ['vanilla/tableMoves/cellMotion.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableMoves/cellMotion.ts`],
      ['ArrangedColumnsTable/vanilla/boot.ts', `${onGitHub}/pages/Demos/Tables/builds/ArrangedColumnsTable/vanilla/boot.ts`],
      ['frame/vanilla/framedColumns.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/framedColumns.ts`],
      ['Tables/framesPage.ts', `${onGitHub}/pages/Demos/Tables/framesPage.ts`],
      ['Tables/columnOrder/chosenColumns.ts', `${onGitHub}/pages/Demos/Tables/columnOrder/chosenColumns.ts`],
      ['Tables/readerChoices/choicesMessage.ts', `${onGitHub}/pages/Demos/Tables/readerChoices/choicesMessage.ts`],
      ['Tables/readerChoices/choicesAppliedMessage.ts', `${onGitHub}/pages/Demos/Tables/readerChoices/choicesAppliedMessage.ts`],
      ['Tables/columnOrder/columnsMovedMessage.ts', `${onGitHub}/pages/Demos/Tables/columnOrder/columnsMovedMessage.ts`],
      ['ArrangedColumnsTable/ArrangedColumnsTableBuild.tsx', `${onGitHub}/pages/Demos/Tables/builds/ArrangedColumnsTable/ArrangedColumnsTableBuild.tsx`],
      ['TableFrame/TableFrame.tsx', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/TableFrame.tsx`],
      ['TableFrame/useFrameHearing.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameHearing.ts`],
      ['TableFrame/useFrameTelling.ts', `${onGitHub}/pages/Demos/Tables/frame/TableFrame/useFrameTelling.ts`],
      ['Tables/frame/useFrameMessages.ts', `${onGitHub}/pages/Demos/Tables/frame/useFrameMessages.ts`],
      ['Tables/keptArrangement/useColumnOrder.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnOrder.ts`],
      ['Tables/keptArrangement/landedEntry.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/landedEntry.ts`],
      ['Tables/keptArrangement/useColumnTraversal.ts', `${onGitHub}/pages/Demos/Tables/keptArrangement/useColumnTraversal.ts`],
      ['Tables/frame/useAddressedChoices.ts', `${onGitHub}/pages/Demos/Tables/frame/useAddressedChoices.ts`],
      ['Tables/columnOrder/columnOrder.ts', `${onGitHub}/pages/Demos/Tables/columnOrder/columnOrder.ts`],
      ['vanilla/tableBehavior/columns.ts', `${onGitHub}/pages/Demos/Tables/frame/vanilla/tableBehavior/columns.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['DragSortableTable/SortableTable.css', `${onGitHub}/components/DragSortableTable/SortableTable.css`],
      ['Tables/builds/TableBuild.css', `${onGitHub}/pages/Demos/Tables/builds/TableBuild.css`],
      ['Tables/TableRoom.css', `${onGitHub}/pages/Demos/Tables/TableRoom.css`],
      ['Tables/builds/TickedCell.css', `${onGitHub}/pages/Demos/Tables/builds/TickedCell.css`],
      ['ArrangedColumnsTable/vanilla/arranged-columns-table.html', `${onGitHub}/pages/Demos/Tables/builds/ArrangedColumnsTable/vanilla/arranged-columns-table.html`],
      ['styles/surface.css', `${onGitHub}/styles/surface.css`]
    ]);
  });
});
