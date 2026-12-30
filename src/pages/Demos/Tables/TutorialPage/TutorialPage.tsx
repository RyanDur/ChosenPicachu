import {FC, ReactElement} from 'react';
import {matchOn} from '@ryandur/sand';
import {PartSection, PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {ArrangedColumnsTableBuild} from '../builds/ArrangedColumnsTable';
import {ArrangedRowsTableBuild} from '../builds/ArrangedRowsTable';
import {OrderedRowsTableBuild} from '../builds/OrderedRowsTable';
import {Tutorial, tableTutorials, tableParts, tablesBook, tablesBookNeighbors} from '../partPages';
import {AcceptanceExamples, PartStory, TraderPreview} from '../stories';
import {DemoLink} from '@pages/Demos/DemoLink';
import {ColumnListings} from './ColumnListings';
import {ColumnOpening} from './ColumnOpening';
import {MenuListings} from './MenuListings';
import {ResizeListings} from './ResizeListings';
import {RowListings} from './RowListings';
import {RowOpening} from './RowOpening';
import {useTutorialOnThePage} from './useTutorialOnThePage';
import {WorldDial} from '../WorldDial';
import {Exhibit} from '../../Exhibit';
import {TableNotes, WidenedTableNotes, RowsNotes, MovedRowsNotes} from './tableNotes';
import {WidenedColumnsTableBuild} from '../builds/WidenedColumnsTable';
import {TableFigure} from '../TableFigure';

const matchTutorial = matchOn([...tableTutorials.all()]);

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

const BuiltStoresNote: FC = () => {
  const {ordinal, name} = tableParts.overviewOf('the-live-table-and-the-store');
  return <p className="paragraph">
    This tutorial starts with two stores already built. Part {ordinal} of the tables tab,
    “<DemoLink to={tableParts.addressOf('the-live-table-and-the-store')}>{name}</DemoLink>”, builds the page’s store,
    and part {tableTutorials.ordinalOf('column')},
    “<DemoLink to={tableTutorials.addressOf('column')}>{tableTutorials.nameOf('column')}</DemoLink>”, builds the
    table’s own. If either is new to you, read that part first.
  </p>;
};

export const TutorialPage: FC = () =>
  useTutorialOnThePage().whenShown(tutorial => {
    const ordinal = tableTutorials.ordinalOf(tutorial);
    const place = `${demoTab.names[Tabs.tables]} · part ${ordinal} of ${tablesBook.inTheBook}`;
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
          {matchTutorial(tutorial, {
            column: (): ReactElement => <ArrangedColumnsExhibit/>,
            row: (): ReactElement => <ArrangedRowsExhibit/>,
            menu: (): ReactElement => <OrderedRowsExhibit/>,
            resize: (): ReactElement => <WidenedColumnsExhibit/>
          }).orNull()}
          <WorldDial/>
          {matchTutorial(tutorial, {
            column: (): ReactElement => <ColumnOpening/>,
            row: (): ReactElement => <RowOpening/>,
            menu: (): ReactElement => <BuiltStoresNote/>,
            resize: (): ReactElement => <BuiltStoresNote/>
          }).orNull()}
          {matchTutorial(tutorial, {
            column: (): ReactElement => <ColumnListings/>,
            row: (): ReactElement => <RowListings/>,
            menu: (): ReactElement => <MenuListings/>,
            resize: (): ReactElement => <ResizeListings/>
          }).orNull()}
        </section>
        <TraderPreview/>
        <PartFoot/>
      </PartBody>
    </PartSection></CurrentPartContext>;
  });
