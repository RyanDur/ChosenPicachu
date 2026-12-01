import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DemoTopics, demoTab} from '@pages/Demos';
import {Aggregations} from './Aggregations';
import {Tutorial, tableTutorials} from './tutorial-pages';
import {ColumnOpening, ColumnRecipe, MenuRecipe, ResizeRecipe, RowOpening, RowRecipe} from './Recipe';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tableParts} from './part-pages';
import {tablesBook} from './tables-book';
import {useShownTutorial} from './useShownTutorial';
import {WorldDial} from './WorldDial';
import {usePartsBeside} from './usePartsBeside';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {StillExhibit} from './StillExhibit';

const recipes: Record<Tutorial, FC> = {
  column: ColumnRecipe,
  row: RowRecipe,
  menu: MenuRecipe,
  resize: ResizeRecipe
};

const introductions: Record<Tutorial, string> = {
  column: 'The third story, built all the way through.',
  row: 'The fourth story, built all the way through.',
  menu: 'The fifth story, built all the way through.',
  resize: 'The sixth story, built all the way through.'
};

const widenedName = 'A column the trader can widen';

const WidenedTable: FC = () =>
  <Exhibit name={widenedName}>
    <Aggregations/>
    <ExhibitFoot><strong className="bold">{`${widenedName}.`}</strong> A width is a share of the table, and a column
      widens by taking from its neighbor.</ExhibitFoot>
  </Exhibit>;

const tables: Record<Tutorial, FC> = {
  column: StillExhibit,
  row: StillExhibit,
  menu: StillExhibit,
  resize: WidenedTable
};

const BuildsOnTheTable: FC<{table: string}> = ({table}) => {
  const startingAt = tableParts.told(tableTutorials.startingPart);
  const to = tableParts.addressOf(tableTutorials.startingPart);
  return <p className="paragraph">
    This tutorial builds on the {table} above. It starts where part {startingAt.ordinal} of the tables tab,
    “<DemoLink to={to}>{startingAt.name}</DemoLink>”, ends,
    with the page’s store, the table’s own store and the actions each one takes through its dispatch. If
    those are new to you, read that part first.
  </p>;
};

const openings: Record<Tutorial, FC> = {
  column: ColumnOpening,
  row: RowOpening,
  menu: () => <BuildsOnTheTable table="table"/>,
  resize: () => <BuildsOnTheTable table="live table"/>
};

export const TutorialPage: FC = () => {
  const partsBeside = usePartsBeside();
  return useShownTutorial().either(tutorial => {
    const TutorialRecipe = recipes[tutorial];
    const Opening = openings[tutorial];
    const Table = tables[tutorial];
    const place = `${demoTab.names[DemoTopics.tables]} · part ${tableTutorials.ordinalOf(tutorial)} of ${tablesBook.inTheBook}`;
    const part = {heading: tableTutorials.nameOf(tutorial), headingId: `${tutorial}-heading`, place, ...partsBeside(tutorial)};
    return <ThePart value={part}><PartSection>
      <PartItself>
        <PartOpening><p className="paragraph">{introductions[tutorial]}</p></PartOpening>
        <section className="part-demo">
          <Table/>
          <WorldDial/>
          <Opening/>
          <TutorialRecipe/>
        </section>
        <PartFoot/>
      </PartItself>
    </PartSection></ThePart>;
  }, () => null);
};
