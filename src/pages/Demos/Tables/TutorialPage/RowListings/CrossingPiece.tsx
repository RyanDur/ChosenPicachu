import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import surveySource from '@components/DragSortableTable/model/survey.ts?sample';

const columnPart = tableTutorials.ordinalOf('column');

export const CrossingPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(surveySource, 'const laidFrom = <'), lines.blank,
    ...carve.unit(surveySource, 'const rowUnder = (')
  ]}/></code></pre>
  <PieceNote when="Runs on every move of the pointer during a drag.">Which row the pointer is over. The first test is
    sideways: when the pointer is left or right of the table, no row gives way. Then <code
    className="monospaced">laidFrom</code> lays the rows out from the
    measurements, starting
    at <code className="monospaced">rowsTop</code>. <code className="monospaced">struckPast</code> is the test from
    part {columnPart} with the same margin, now run against the pointer’s y.</PieceNote>
</li>;
