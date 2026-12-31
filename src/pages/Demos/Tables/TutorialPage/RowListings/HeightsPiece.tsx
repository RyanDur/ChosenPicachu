import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {World} from '@pages/Demos/readerSettings';
import {tableTutorials} from '../../partPages';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';
import surveyedTableSource from '../../frame/vanilla/tableBehavior/surveyedTable.ts?sample';
import selfMeasuresSource from '@components/DragSortableTable/measurement/selfMeasures.ts?sample';

const columnPart = tableTutorials.ordinalOf('column');

const heightsTaken: Record<World, ReactNode> = {
  react: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(selfMeasuresSource, 'const rowHeader = '), lines.blank,
      ...carve.unit(measuresSource, 'const rowHeights = ')
    ]}/></code></pre>
    <PieceNote when={'A row’s header cell reports when it is drawn and each time its size changes. rowHeights runs once '
      + 'for each drag, inside the lift, and on each up or down arrow pressed on a grip.'}>The survey’s other half.
      Part {columnPart} used the table and the width of each column. A row’s header cell is as tall as its row, so it
      reports the row’s height along with its own padding. <code className="monospaced">rowHeights</code> reads the
      heights back in the order the rows stand.</PieceNote>
  </li>,
  vanilla: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(surveyedTableSource, 'const rowHeights = '), lines.blank,
      ...carve.unit(surveyedTableSource, 'const of = ')
    ]}/></code></pre>
    <PieceNote when={'of runs once for each drag, inside the lift. rowHeights also runs on each up or down arrow '
      + 'pressed on a grip.'}>The survey’s other half. Part {columnPart} used the
      table and the width of each column. <code className="monospaced">rowHeights</code> asks the browser how tall each
      row of the body is, in the order the rows stand. <code className="monospaced">of</code> puts the measurements
      together, all taken once for each drag, at the lift.</PieceNote>
  </li>
};

export const HeightsPiece: FC = () => {
  const {world} = useControls();
  return heightsTaken[world];
};
