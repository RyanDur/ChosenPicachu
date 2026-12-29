import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {listingHeadings} from '@pages/Demos/Recipe';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

const movingARow = 'Move a row';
const onGitHub = 'https://github.com/RyanDur/ChosenPicachu/blob/main/src';

describe('the code of the part Move a row', () => {
  test('says under the React grip what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demoPage.part(movingARow), listingHeadings.script)))
      .toContainEqual(['The grip, RowGrip', 'Runs each time the row is drawn.']);
  });

  test('says under the vanilla grip what it means, and when it runs', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demoPage.part(movingARow), listingHeadings.script)))
      .toContainEqual(['Wires each grip', 'Runs once for each grip, when the page’s script starts.']);
  });

  test('shows the reader who chose the vanilla build its HTML', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.headings(demoPage.part(movingARow))).toContain(listingHeadings.markup);
  });

  test('shows the reader of the React build no HTML listing', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    await tablesTab.place();

    expect(listings.headings(demoPage.part(movingARow))).not.toContain(listingHeadings.markup);
  });

  test('links the React build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demoPage.part(movingARow))).toEqual([
      ['DragSortableTable/model/arrangement.ts', `${onGitHub}/components/DragSortableTable/model/arrangement.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['components/market/arrangedView.ts', `${onGitHub}/components/market/arrangedView.ts`],
      ['DragSortableTable/model/lift.ts', `${onGitHub}/components/DragSortableTable/model/lift.ts`],
      ['DragSortableTable/model/survey.ts', `${onGitHub}/components/DragSortableTable/model/survey.ts`],
      ['DragSortableTable/model/travel.ts', `${onGitHub}/components/DragSortableTable/model/travel.ts`],
      ['DragSortableTable/model/arrows.ts', `${onGitHub}/components/DragSortableTable/model/arrows.ts`],
      ['DragSortableTable/model/grip.ts', `${onGitHub}/components/DragSortableTable/model/grip.ts`],
      ['RowGrip/RowGrip.tsx', `${onGitHub}/components/DragSortableTable/RowHeader/RowGrip/RowGrip.tsx`],
      ['RowHeader/RowHeader.tsx', `${onGitHub}/components/DragSortableTable/RowHeader/RowHeader.tsx`],
      ['DragSortableTable/arranging/useSelfMeasured.ts', `${onGitHub}/components/DragSortableTable/arranging/useSelfMeasured.ts`],
      ['DragSortableTable/arranging/useTableMeasures.ts', `${onGitHub}/components/DragSortableTable/arranging/useTableMeasures.ts`],
      ['DragSortableTable/measuring/selfMeasures.ts', `${onGitHub}/components/DragSortableTable/measuring/selfMeasures.ts`],
      ['DragSortableTable/measuring/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measuring/ownSizes.ts`],
      ['DragSortableTable/model/measures.ts', `${onGitHub}/components/DragSortableTable/model/measures.ts`],
      ['DragSortableTable/Table.tsx', `${onGitHub}/components/DragSortableTable/Table.tsx`],
      ['DragSortableTable/Body.tsx', `${onGitHub}/components/DragSortableTable/Body.tsx`],
      ['ArrangedRowsTable/ArrangedRowsTable.tsx', `${onGitHub}/pages/Demos/Tables/Builds/ArrangedRowsTable/ArrangedRowsTable.tsx`],
      ['Tables/ArrangedRowsTableInItsWorld.tsx', `${onGitHub}/pages/Demos/Tables/ArrangedRowsTableInItsWorld.tsx`],
      ['Tables/useRowsKept.ts', `${onGitHub}/pages/Demos/Tables/useRowsKept.ts`],
      ['Tables/useRowOrder.ts', `${onGitHub}/pages/Demos/Tables/useRowOrder.ts`],
      ['Tables/rowOrder.ts', `${onGitHub}/pages/Demos/Tables/rowOrder.ts`],
      ['Tables/useRowsTraversed.ts', `${onGitHub}/pages/Demos/Tables/useRowsTraversed.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['RowGrip/RowGrip.css', `${onGitHub}/components/DragSortableTable/RowHeader/RowGrip/RowGrip.css`],
      ['DragSortableTable/sortable.css', `${onGitHub}/components/DragSortableTable/sortable.css`]
    ]);
  });

  test('links the vanilla build’s working code to its files on GitHub', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=vanilla')}/>);

    await tablesTab.place();

    expect(listings.workingCode(demoPage.part(movingARow))).toEqual([
      ['DragSortableTable/model/arrangement.ts', `${onGitHub}/components/DragSortableTable/model/arrangement.ts`],
      ['components/market/marketReads.ts', `${onGitHub}/components/market/marketReads.ts`],
      ['components/market/arrangedView.ts', `${onGitHub}/components/market/arrangedView.ts`],
      ['DragSortableTable/model/lift.ts', `${onGitHub}/components/DragSortableTable/model/lift.ts`],
      ['DragSortableTable/model/survey.ts', `${onGitHub}/components/DragSortableTable/model/survey.ts`],
      ['DragSortableTable/model/travel.ts', `${onGitHub}/components/DragSortableTable/model/travel.ts`],
      ['DragSortableTable/model/arrows.ts', `${onGitHub}/components/DragSortableTable/model/arrows.ts`],
      ['DragSortableTable/model/grip.ts', `${onGitHub}/components/DragSortableTable/model/grip.ts`],
      ['DragSortableTable/measuring/ownSizes.ts', `${onGitHub}/components/DragSortableTable/measuring/ownSizes.ts`],
      ['Vanilla/table/byName.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/byName.ts`],
      ['Vanilla/table/surveyedTable.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/surveyedTable.ts`],
      ['Vanilla/table/grip.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/grip.ts`],
      ['Vanilla/table/carry.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/carry.ts`],
      ['Vanilla/eager.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/eager.ts`],
      ['Vanilla/boot.ts', `${onGitHub}/pages/Demos/Tables/Builds/ArrangedRowsTable/Vanilla/boot.ts`],
      ['Vanilla/keyOfLookbackNamed.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/keyOfLookbackNamed.ts`],
      ['Vanilla/table/rows.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/rows.ts`],
      ['Vanilla/table/focus.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/table/focus.ts`],
      ['Vanilla/framedRowOrder.ts', `${onGitHub}/pages/Demos/Tables/Frame/Vanilla/framedRowOrder.ts`],
      ['Tables/chosenRows.ts', `${onGitHub}/pages/Demos/Tables/chosenRows.ts`],
      ['Tables/rowsMovedMessage.ts', `${onGitHub}/pages/Demos/Tables/rowsMovedMessage.ts`],
      ['Tables/ArrangedRowsTableInItsWorld.tsx', `${onGitHub}/pages/Demos/Tables/ArrangedRowsTableInItsWorld.tsx`],
      ['Tables/useRowOrder.ts', `${onGitHub}/pages/Demos/Tables/useRowOrder.ts`],
      ['Tables/rowOrder.ts', `${onGitHub}/pages/Demos/Tables/rowOrder.ts`],
      ['DragSortableTable/model/report.ts', `${onGitHub}/components/DragSortableTable/model/report.ts`],
      ['RowGrip/RowGrip.css', `${onGitHub}/components/DragSortableTable/RowHeader/RowGrip/RowGrip.css`],
      ['DragSortableTable/sortable.css', `${onGitHub}/components/DragSortableTable/sortable.css`],
      ['Vanilla/arranged-rows-table.html', `${onGitHub}/pages/Demos/Tables/Builds/ArrangedRowsTable/Vanilla/arranged-rows-table.html`]
    ]);
  });
});
