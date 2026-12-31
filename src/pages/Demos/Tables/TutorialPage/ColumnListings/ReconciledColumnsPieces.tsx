import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import frameColumnsSource from '../../frame/vanilla/tableBehavior/columns.ts?sample';
import bootSource from '../../builds/ArrangedColumnsTable/vanilla/boot.ts?sample';

export const ReconciledColumnsPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(bootSource, "table.addEventListener('column-moved'",
      "table.addEventListener('column-moved'")}/></code></pre>
    <PieceNote when="Runs each time a column changes places.">The page’s answer. When the table says a column moved,
      the page dispatches the action above to its own store, the one that holds the trades.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(bootSource, 'market.subscribe(previous =>', 'market.subscribe(previous =>'), lines.blank,
      ...carve.unit(frameColumnsSource, 'const reconcileColumns = ')
    ]}/></code></pre>
    <PieceNote when={'The listener runs after every action the page’s store is sent. reconcileColumns runs when the '
      + 'store’s order differs from the order on the page.'}>Moves the cells. After each action, the store tells every
      listener four things: the state before the change, how to read the state now, the dispatch, and the action. This
      listener takes only the first. It hands the table the columns as they stood, and when their order has changed,
      the table tells the page outside the frame. For each row of the table, header row included, <code
        className="monospaced">reconcileColumns</code> puts each cell at the place its column now has in the store’s
      order. <code className="monospaced">insertBefore</code> moves a cell that is already on the page, so nothing is
      made or thrown away. A cell that is already in its place is left alone.</PieceNote>
  </li>
</>;
