import {FC, ReactElement} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DemoTopics, demoTab} from '@pages/Demos';
import {Aggregations} from './Aggregations';
import {Tutorial, tableTutorials} from './tutorial-pages';
import {
  ColumnListings,
  ColumnOpening,
  HowWeWillKnow,
  MenuRecipe,
  ResizeRecipe,
  RowOpening,
  RowRecipe,
  StoryThisPartBuilds,
  WhatWePutInFrontOfTheTrader
} from './Recipe';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tableParts} from './part-pages';
import {tablesBook} from './tables-book';
import {useShownTutorial} from './useShownTutorial';
import {WorldDial} from './WorldDial';
import {tablesBookNeighbors} from './parts-beside';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {StillTableAbove} from './StillTableAbove';
import {TableTold} from './TableTold';
import '../Tutorials.css';

const recipes: Record<Tutorial, FC> = {
  column: ColumnListings,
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

const movedName = 'A column the trader can move';

const MovedTable: FC = () =>
  <Exhibit name={movedName}>
    <Aggregations><TableTold/></Aggregations>
    <ExhibitFoot><strong className="bold">{`${movedName}.`}</strong> Drag a header between the first and the last, or
      focus one and press an arrow key.</ExhibitFoot>
  </Exhibit>;

const WidenedTable: FC = () =>
  <Exhibit name={widenedName}>
    <Aggregations/>
    <ExhibitFoot><strong className="bold">{`${widenedName}.`}</strong> A width is a share of the table, and a column
      widens by taking from its neighbor.</ExhibitFoot>
  </Exhibit>;

const tables: Record<Tutorial, FC> = {
  column: MovedTable,
  row: StillTableAbove,
  menu: StillTableAbove,
  resize: WidenedTable
};

const StartsWhereTheStoreWasBuilt: FC = () => {
  const startingAt = tableParts.told(tableTutorials.startingPart);
  const to = tableParts.addressOf(tableTutorials.startingPart);
  return <p className="paragraph">
    This tutorial starts where part {startingAt.ordinal} of the tables tab,
    “<DemoLink to={to}>{startingAt.name}</DemoLink>”, ends,
    with the page’s store, the table’s own store, and the actions each takes through its dispatch. If those are
    new to you, read that part first.
  </p>;
};

const openings: Record<Tutorial, FC> = {
  column: ColumnOpening,
  row: RowOpening,
  menu: StartsWhereTheStoreWasBuilt,
  resize: StartsWhereTheStoreWasBuilt
};

type TutorialOnThePage = {
  whenShown: (show: (tutorial: Tutorial) => ReactElement) => ReactElement | null;
};

const useTutorialOnThePage = (): TutorialOnThePage => {
  const tutorial = useShownTutorial();
  return {whenShown: show => tutorial.map(show).orNull()};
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
