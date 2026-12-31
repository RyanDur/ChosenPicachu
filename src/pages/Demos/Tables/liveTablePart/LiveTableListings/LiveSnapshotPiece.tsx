import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tablesBook} from '../../partPages';
import liveTableSource from '../../builds/LiveTable/LiveTable.tsx?sample';
import liveSnapshotSource from '../../builds/LiveTable/LiveTableBuild/useLiveSnapshot.ts?sample';

export const LiveSnapshotPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(liveSnapshotSource, 'const pastShown:'), lines.blank,
    ...carve.unit(liveSnapshotSource, 'export const useLiveSnapshot ='), lines.blank,
    ...carve.between(liveTableSource, '<td className="numbers-lined-up cell ruled-cell" data-ticked={row.trades.ticked}>',
      '</td>')
  ]}/></code></pre>
  <PieceNote when="Runs each time the state changes.">The table reads its rows from the store. While it waits for the
    recent past, it shows part {tablesBook.ordinalOf('the-still-table')}’s dashes. <code
    className="monospaced">pastShown</code> has an entry for each state the recent past can be in: <code
    className="monospaced">busy</code> is true while the table waits for it, and <code
    className="monospaced">refused</code> is true when the market refused it. Each number
    carries <code className="monospaced">data-ticked</code>, up or down, and a screen reader hears the same
    word.</PieceNote>
</li>;
