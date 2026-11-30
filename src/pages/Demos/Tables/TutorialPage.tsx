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

type ExhibitWords = {
  name: string;
  says: string;
};

const movingTable: ExhibitWords = {
  name: 'Columns and rows that move while the numbers keep arriving',
  says: 'The order of each lives in the store, and a drag is measured once.'
};

const exhibits: Record<Tutorial, ExhibitWords> = {
  column: {
    name: 'A column that moves while the numbers keep arriving',
    says: 'The order lives in the store, and the drag is measured once.'
  },
  row: movingTable,
  menu: {
    name: 'A table that keeps its rows in order',
    says: 'The ordering is one fact in the store, and reset gives the trader’s order back.'
  },
  resize: {
    name: 'A column the trader can widen',
    says: 'A width is a share of the table, and a column widens by taking from its neighbor.'
  }
};

const BuildsOnTheLiveTable: FC = () => {
  const startingAt = tableParts.told(tableTutorials.startingPart);
  const to = tableParts.addressOf(tableTutorials.startingPart);
  return <p className="paragraph">
    This tutorial builds on the live table above. It starts where part {startingAt.ordinal} of the tables tab,
    “<DemoLink to={to}>{startingAt.name}</DemoLink>”, ends,
    with the page’s store, the table’s own store and the actions each one takes through its dispatch. If
    those are new to you, read that part first.
  </p>;
};

const openings: Record<Tutorial, FC> = {
  column: ColumnOpening,
  row: RowOpening,
  menu: BuildsOnTheLiveTable,
  resize: BuildsOnTheLiveTable
};

export const TutorialPage: FC = () => {
  const partsBeside = usePartsBeside();
  return useShownTutorial().either(tutorial => {
    const TutorialRecipe = recipes[tutorial];
    const Opening = openings[tutorial];
    const exhibit = exhibits[tutorial];
    const place = `${demoTab.names[DemoTopics.tables]} · part ${tableTutorials.ordinalOf(tutorial)} of ${tablesBook.inTheBook}`;
    const part = {heading: tableTutorials.nameOf(tutorial), headingId: `${tutorial}-heading`, place, ...partsBeside(tutorial)};
    return <ThePart value={part}><PartSection>
      <PartItself>
        <PartOpening><p className="paragraph">{introductions[tutorial]}</p></PartOpening>
        <WorldDial/>
        <section className="part-demo">
          <Exhibit name={exhibit.name}>
            <Aggregations/>
            <ExhibitFoot><strong className="bold">{`${exhibit.name}.`}</strong> {exhibit.says}</ExhibitFoot>
          </Exhibit>
          <Opening/>
          <TutorialRecipe/>
        </section>
        <PartFoot/>
      </PartItself>
    </PartSection></ThePart>;
  }, () => null);
};
