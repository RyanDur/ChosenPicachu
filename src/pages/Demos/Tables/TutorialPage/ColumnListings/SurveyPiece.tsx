import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {World} from '@pages/Demos/readerSettings';
import {DemoLink} from '@pages/Demos/DemoLink';
import {maybeDefinitionAddress} from '@pages/Demos/Charts/partPages';
import {tableTutorials} from '../../partPages';
import ownSizesSource from '@components/DragSortableTable/measurement/ownSizes.ts?sample';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';
import tableSource from '@components/DragSortableTable/Table.tsx?sample';
import namedSizesSource from '../../frame/vanilla/tableBehavior/namedSizes.ts?sample';
import surveyedTableSource from '../../frame/vanilla/tableBehavior/surveyedTable.ts?sample';

const rowPart = tableTutorials.ordinalOf('row');
const widthPart = tableTutorials.ordinalOf('resize');

const surveyTaken: Record<World, ReactNode> = {
  react: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(tableSource, 'onPointerDownCapture={', 'onPointerDownCapture={'), lines.blank,
      ...carve.unit(ownSizesSource, 'const box = '), lines.blank,
      ...carve.unit(measuresSource, 'const columnWidths = '), lines.blank,
      ...carve.unit(measuresSource, 'const surveyed = ')
    ]}/></code></pre>
    <PieceNote when={'The table measures itself on every press. surveyed runs once for each drag, inside the lift. '
      + 'columnWidths also runs each time an arrow key moves a column.'}>The
      survey. <code className="monospaced">onPointerDownCapture</code> runs on the way down to whatever was pressed, so
      the table hears the press before the header does. <code className="monospaced">selfMeasures.table</code> takes the
      table’s <code className="monospaced">box</code> and wraps it in an action, which goes to a store of sizes that the
      lift reads. <code
        className="monospaced">getBoundingClientRect</code> asks the browser where a box is and how big it is, which
      makes the browser finish its layout first. Each header measures its own width when it is drawn, and again each
      time its size changes, and sends it to the same store, so <code className="monospaced">columnWidths</code> only
      gathers the widths, in the order the columns stand. Part {widthPart} shows how. The rows’ heights come in
      part {rowPart}. The answer is kept with the drag.</PieceNote>
  </li>,
  vanilla: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(ownSizesSource, 'const box = '), lines.blank,
      ...carve.unit(namedSizesSource, 'export const namedSizes = <'), lines.blank,
      ...carve.unit(surveyedTableSource, 'const columnWidths = '), lines.blank,
      ...carve.unit(surveyedTableSource, 'const of = ')
    ]}/></code></pre>
    <PieceNote when={'of runs once for each drag, inside the lift. columnWidths also runs each time an arrow key moves '
      + 'a column.'}>The survey. <code
        className="monospaced">getBoundingClientRect</code> asks the browser where a box is and how big it is, which
      makes the browser finish its layout first. We ask for the table, for each header and for each row’s height, once
      for each drag. <code
        className="monospaced">namedSizes</code> files each size under the name of the column or row it belongs
      to. <code className="monospaced">maybe</code> wraps each part in a <DemoLink
        to={maybeDefinitionAddress}>Maybe</DemoLink>, a value that holds one thing or nothing, and <code
        className="monospaced">some</code> makes one that holds the size. A name with no part or no size is left out.
      Part {rowPart} puts the heights to use. The answer is kept with the drag.</PieceNote>
  </li>
};

export const SurveyPiece: FC = () => {
  const {world} = useControls();
  return surveyTaken[world];
};
