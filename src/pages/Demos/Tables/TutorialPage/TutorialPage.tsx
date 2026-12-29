import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartBody} from '@pages/Demos/PartBody';
import {CurrentPartContext} from '@pages/Demos/currentPartContext';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DemoTopics, demoTab} from '@pages/Demos';
import {ArrangedColumnsTableBuild} from '../ArrangedColumnsTableBuild';
import {ArrangedRowsTableBuild} from '../ArrangedRowsTableBuild';
import {OrderedRowsTableBuild} from '../OrderedRowsTableBuild';
import {Tutorial, tableTutorials} from '../tutorialPages';
import {
  ColumnListings,
  ColumnOpening,
  AcceptanceExamples,
  MenuListings,
  ResizeListings,
  RowOpening,
  RowListings,
  PartStory,
  TraderPreview
} from '../recipe';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tableParts} from '../partPages';
import {tablesBook} from '../tablesBook';
import {useTutorialOnThePage} from './useTutorialOnThePage';
import {WorldDial} from '../WorldDial';
import {tablesBookNeighbors} from '../tablesBookNeighbors';
import {Exhibit} from '../../Exhibit';
import {TableNotes} from '../TableNotes';
import {WidenedColumnsTableBuild} from '../WidenedColumnsTableBuild';
import {WidenedTableNotes} from '../WidenedTableNotes';
import {RowsNotes} from '../RowsNotes';
import {MovedRowsNotes} from '../MovedRowsNotes';
import {TableFigure} from '../TableFigure';
import '../../Tutorials.css';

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

const ArrangedColumnsExhibit: FC = () =>
  <Exhibit name={movedName}>
    <TableFigure instruction="Drag a header between the first and the last, or focus one and press an arrow key">
      <ArrangedColumnsTableBuild><TableNotes/></ArrangedColumnsTableBuild>
    </TableFigure>
    <p className="paragraph"><strong className="bold">{`${movedName}.`}</strong> The order lives in the store, and the
      drag works from one set of measurements.</p>
  </Exhibit>;

const rowsMovedName = 'A row the trader can put on top';

const ArrangedRowsExhibit: FC = () =>
  <Exhibit name={rowsMovedName}>
    <TableFigure instruction={'Drag a row by its grip, or focus a grip and press the up or down arrow. ' +
      `The columns still move, as in part ${tableTutorials.ordinalOf('column')}`}>
      <ArrangedRowsTableBuild><MovedRowsNotes/></ArrangedRowsTableBuild>
    </TableFigure>
    <p className="paragraph"><strong className="bold">{`${rowsMovedName}.`}</strong> The rows’ order lives in the store
      beside the columns’, and every row can move.</p>
  </Exhibit>;

const WidenedColumnsExhibit: FC = () =>
  <Exhibit name={widenedName}>
    <TableFigure instruction={'Drag the handle at the end of a header, or focus the handle and press the left or ' +
      'right arrow. ' +
      `Parts ${tableTutorials.ordinalOf('column')} to ${tableTutorials.ordinalOf('menu')} still work`}>
      <WidenedColumnsTableBuild><WidenedTableNotes/></WidenedColumnsTableBuild>
    </TableFigure>
    <p className="paragraph"><strong className="bold">{`${widenedName}.`}</strong> A width is a share of the table, and
      a column widens by taking from its neighbor.</p>
  </Exhibit>;

const orderedName = 'A table that keeps its rows in order';

const OrderedRowsExhibit: FC = () =>
  <Exhibit name={orderedName}>
    <TableFigure instruction={'Press the button in a header and choose. The rows and the columns still move, as in ' +
      `parts ${tableTutorials.ordinalOf('column')} and ${tableTutorials.ordinalOf('row')}`}>
      <OrderedRowsTableBuild><RowsNotes/></OrderedRowsTableBuild>
    </TableFigure>
    <p className="paragraph"><strong className="bold">{`${orderedName}.`}</strong> The ordering is one fact in the
      store, and reset gives the trader’s order back.</p>
  </Exhibit>;

const tables: Record<Tutorial, FC> = {
  column: ArrangedColumnsExhibit,
  row: ArrangedRowsExhibit,
  menu: OrderedRowsExhibit,
  resize: WidenedColumnsExhibit
};

const BuiltStoresNote: FC = () => {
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
  menu: BuiltStoresNote,
  resize: BuiltStoresNote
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
    return <CurrentPartContext value={part}><PartSection>
      <PartBody>
        <PartOpening><p className="paragraph">{introductions[tutorial]}</p></PartOpening>
        <PartStory/>
        <AcceptanceExamples/>
        <section className="part-demo">
          <Table/>
          <WorldDial/>
          <Opening/>
          <TutorialRecipe/>
        </section>
        <TraderPreview/>
        <PartFoot/>
      </PartBody>
    </PartSection></CurrentPartContext>;
  });
