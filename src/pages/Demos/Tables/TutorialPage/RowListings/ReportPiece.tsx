import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';

export const ReportPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(reportSource, 'const move = (',
    'moved to ${landedAt')}/></code></pre>
  <PieceNote when="Runs when a move ends in a new place.">The move report for a row, such as “session moved to 1 of
    5”, is the case <code className="monospaced">unions.caseOf</code> runs when the report is about a row. It goes
    into the same output element as a column’s report, and a screen reader announces it.</PieceNote>
</li>;
