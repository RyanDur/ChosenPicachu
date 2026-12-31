import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import reducerSource from '@components/DragSortableTable/model/reducer.ts?sample';
import reducersSource from '@components/store/reducers.ts?sample';

export const ReducerPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(reducerSource, 'const widths = reducers'), lines.blank,
    ...carve.unit(reducerSource, 'const answering:'), lines.blank,
    ...carve.unit(reducersSource, 'const combined = ')
  ]}/></code></pre>
  <PieceNote when="Runs on every action the table’s store is sent.">The table’s reducer, made of four: <code
    className="monospaced">motion</code>, <code className="monospaced">widths</code>, <code
    className="monospaced">dragging</code> and <code className="monospaced">sorting</code>. <code
    className="monospaced">combined</code> passes each action through all four in turn. Each one answers only the
    actions it cares about, and returns the state untouched for the rest. <code
    className="monospaced">widths</code> answers everything a handle does.</PieceNote>
</li>;
