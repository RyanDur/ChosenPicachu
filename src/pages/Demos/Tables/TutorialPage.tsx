import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DemoTopics, demoTab} from '@pages/Demos';
import {ArrangedColumnsTableInItsWorld} from './ArrangedColumnsTableInItsWorld';
import {ArrangedRowsTableInItsWorld} from './ArrangedRowsTableInItsWorld';
import {OrderedRowsTableInItsWorld} from './OrderedRowsTableInItsWorld';
import {Tutorial, tableTutorials} from './tutorial-pages';
import {
  ColumnListings,
  ColumnOpening,
  HowWeWillKnow,
  MenuListings,
  ResizeListings,
  RowOpening,
  RowListings,
  StoryThisPartBuilds,
  WhatWePutInFrontOfTheTrader
} from './Recipe';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tableParts} from './part-pages';
import {tablesBook} from './tables-book';
import {useTutorialOnThePage} from './useTutorialOnThePage';
import {WorldDial} from './WorldDial';
import {tablesBookNeighbors} from './parts-beside';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {TableTold} from './TableTold';
import {WidenedColumnsTableInItsWorld} from './WidenedColumnsTableInItsWorld';
import {WidenedTableTold} from './WidenedTableTold';
import {RowsTableTold} from './RowsTableTold';
import {MovedRowsTableTold} from './MovedRowsTableTold';
import {TableWindow} from './TableWindow';
import '../Tutorials.css';

const recipes: Record<Tutorial, FC> = {
  column: ColumnListings,
  row: RowListings,
  menu: MenuListings,
  resize: ResizeListings
};

const introductions: Record<Tutorial, string> = {
  column: 'The third story, built all the way through.',
  row: 'The fourth story, built all the way through.',
  menu: 'The fifth story, built all the way through.',
  resize: 'The sixth story, built all the way through.'
};

const widenedName = 'A column the trader can widen';

const movedName = 'A column that moves while the numbers keep arriving';

const MovedTable: FC = () =>
  <Exhibit name={movedName}>
    <TableWindow instruction="Drag a header between the first and the last, or focus one and press an arrow key">
      <ArrangedColumnsTableInItsWorld><TableTold/></ArrangedColumnsTableInItsWorld>
    </TableWindow>
    <ExhibitFoot><strong className="bold">{`${movedName}.`}</strong> The order lives in the store, and the drag works
      from one set of measurements.</ExhibitFoot>
  </Exhibit>;

const rowsMovedName = 'A row the trader can put on top';

const RowsMovedTable: FC = () =>
  <Exhibit name={rowsMovedName}>
    <TableWindow instruction={'Drag a row by its grip, or focus a grip and press the up or down arrow. ' +
      `The columns still move, as in part ${tableTutorials.ordinalOf('column')}`}>
      <ArrangedRowsTableInItsWorld><MovedRowsTableTold/></ArrangedRowsTableInItsWorld>
    </TableWindow>
    <ExhibitFoot><strong className="bold">{`${rowsMovedName}.`}</strong> The rows’ order lives in the store beside the
      columns’, and every row can move.</ExhibitFoot>
  </Exhibit>;

const WidenedTable: FC = () =>
  <Exhibit name={widenedName}>
    <TableWindow instruction={'Drag the handle at the end of a header, or focus the handle and press the left or ' +
      'right arrow. ' +
      `Parts ${tableTutorials.ordinalOf('column')} to ${tableTutorials.ordinalOf('menu')} still work`}>
      <WidenedColumnsTableInItsWorld><WidenedTableTold/></WidenedColumnsTableInItsWorld>
    </TableWindow>
    <ExhibitFoot><strong className="bold">{`${widenedName}.`}</strong> A width is a share of the table, and a column
      widens by taking from its neighbor.</ExhibitFoot>
  </Exhibit>;

const orderedName = 'A table that keeps its rows in order';

const OrderedTable: FC = () =>
  <Exhibit name={orderedName}>
    <TableWindow instruction={'Press the button in a header and choose. The rows and the columns still move, as in ' +
      `parts ${tableTutorials.ordinalOf('column')} and ${tableTutorials.ordinalOf('row')}`}>
      <OrderedRowsTableInItsWorld><RowsTableTold/></OrderedRowsTableInItsWorld>
    </TableWindow>
    <ExhibitFoot><strong className="bold">{`${orderedName}.`}</strong> The ordering is one fact in the store, and reset
      gives the trader’s order back.</ExhibitFoot>
  </Exhibit>;

const tables: Record<Tutorial, FC> = {
  column: MovedTable,
  row: RowsMovedTable,
  menu: OrderedTable,
  resize: WidenedTable
};

const StartsWithBothStoresBuilt: FC = () => {
  const {ordinal, name} = tableParts.told('the-live-table-and-the-store');
  return <p className="paragraph">
    This tutorial starts with two stores already built. Part {ordinal} of the tables tab,
    “<DemoLink to={tableParts.addressOf('the-live-table-and-the-store')}>{name}</DemoLink>”, builds the page’s store,
    and part {tableTutorials.ordinalOf('column')},
    “<DemoLink to={tableTutorials.addressOf('column')}>{tableTutorials.nameOf('column')}</DemoLink>”, builds the
    table’s own. If either is new to you, read that part first.
  </p>;
};

const openings: Record<Tutorial, FC> = {
  column: ColumnOpening,
  row: RowOpening,
  menu: StartsWithBothStoresBuilt,
  resize: StartsWithBothStoresBuilt
};

export const TutorialPage: FC = () =>
  useTutorialOnThePage().whenShown(tutorial => {
    const TutorialRecipe = recipes[tutorial];
    const Opening = openings[tutorial];
    const Table = tables[tutorial];
    const ordinal = tableTutorials.ordinalOf(tutorial);
    const place = `${demoTab.names[DemoTopics.tables]} · part ${ordinal} of ${tablesBook.inTheBook}`;
    const part = {
      heading: tableTutorials.nameOf(tutorial),
      headingId: `${tutorial}-heading`,
      place,
      ...tablesBookNeighbors.of(tutorial)
    };
    return <ThePart value={part}><PartSection>
      <PartItself>
        <PartOpening><p className="paragraph">{introductions[tutorial]}</p></PartOpening>
        <StoryThisPartBuilds/>
        <HowWeWillKnow/>
        <section className="part-demo">
          <Table/>
          <WorldDial/>
          <Opening/>
          <TutorialRecipe/>
        </section>
        <WhatWePutInFrontOfTheTrader/>
        <PartFoot/>
      </PartItself>
    </PartSection></ThePart>;
  });
