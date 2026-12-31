import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import heldTradesSource from '@components/market/lookbacks/heldTrades.ts?sample';
import marketReadsSource from '@components/market/marketReads.ts?sample';
import tradeTotalsSource from '@components/market/lookbacks/tradeTotals.ts?sample';
import {Term} from '../../Term';

export const LookbackPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(heldTradesSource, 'const rows ='), lines.blank,
      ...carve.unit(heldTradesSource, 'const markedAgainstLastShown ='), lines.blank,
      ...carve.unit(heldTradesSource, 'const rowsComparedAgainst ='), lines.blank,
      ...carve.unit(heldTradesSource, 'const markedAgainstLiveTable ='), lines.blank,
      ...carve.unit(heldTradesSource, 'export const heldTrades ='), lines.blank,
      ...carve.between(marketReadsSource, 'lookbackRows: ({trades})', 'lookbackRows: ({trades})')
    ]}/></code></pre>
    <PieceNote when="Runs each time the state changes.">The rows are worked out when they are asked for. <code
      className="monospaced">lookbackRows</code> is the <Term word="read">read</Term> that asks for them, so the table
      asks the store a question and never works the answer out itself. The store keeps only the rows last
      shown, so each number can say which way the newest trades moved it. Until the next delivery after the recent past
      arrives, is refused or is never asked for, the table marks and counts against dashes, since dashes are what it
      showed while it waited.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(marketReadsSource, 'const changed ='), lines.blank,
      ...carve.unit(marketReadsSource, 'const writtenIn ='), lines.blank,
      ...carve.between(marketReadsSource, '  cellsWritten: ({trades})',
        'recentTrades.hydrated(history, streamed).length,')
    ]}/></code></pre>
    <PieceNote when="Runs each time the path or the line under the table is drawn. In the vanilla build, the frame also runs it at each change of its state, to know whether to tell its page.">What the path counts: the trades the store holds for the hour,
      and the cells whose number or mark differs from the rows last shown.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(tradeTotalsSource, 'const lookbacks =')}/></code></pre>
    <PieceNote when="Never changes.">The lookbacks, each with how far back it reaches.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(tradeTotalsSource, 'const perLookback =')}/></code></pre>
    <PieceNote when="Runs each time the rows are read: each time the table is drawn, once more to mark which numbers moved, and again each time the path counts which cells changed.">Each lookback takes the trades inside it, measured back from the
      newest. The session also counts the trades that aged out of the hour.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(tradeTotalsSource, 'const tallied ='), lines.blank,
      ...carve.unit(tradeTotalsSource, 'const totalsOf =')
    ]}/></code></pre>
    <PieceNote when="Runs each time the rows are read: each time the table is drawn, once more to mark which numbers moved, and again each time the path counts which cells changed.">A tally counts the trades, splits the buys from
      the sells, adds up the volume, and keeps the first and last price. The vwap and the change are worked out from
      it.</PieceNote>
  </li>
</>;
