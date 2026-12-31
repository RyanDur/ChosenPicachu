import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';

export const ReportPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(reportSource, 'const move = (', 'sort reset`)')}/></code></pre>
  <PieceNote when="Runs each time the trader chooses from a menu.">The move report for an ordering is the
    case <code className="monospaced">unions.caseOf</code> runs when the report is about a sort: “volume sorted
    descending”, or “volume sort reset”. It goes into the same output element as the other reports.</PieceNote>
</li>;
