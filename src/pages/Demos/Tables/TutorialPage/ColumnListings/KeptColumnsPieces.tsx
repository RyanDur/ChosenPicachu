import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import arrangedColumnsTableSource from '../../builds/ArrangedColumnsTable/ArrangedColumnsTable.tsx?sample';
import keptColumnsSource from '../../keptArrangement/useKeptColumns.ts?sample';
import columnTraversalSource from '../../keptArrangement/useColumnTraversal.ts?sample';
import {Term} from '../../Term';

export const KeptColumnsPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={carve.between(arrangedColumnsTableSource,
      '<Headers onColumnMoved={keptColumns.moved} onColumnLanded={keptColumns.landed}>',
      '<Headers onColumnMoved={keptColumns.moved} onColumnLanded={keptColumns.landed}>')}/></code></pre>
    <PieceNote when="Runs each time a column changes places.">The page’s answer. When the table says a column moved,
      the page passes the move to <code className="monospaced">keptColumns.moved</code>. When the move lands, on the
      drop or on the key, it passes the new order
      to <code className="monospaced">keptColumns.landed</code>.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(keptColumnsSource, 'export const useKeptColumns')}/></code></pre>
    <PieceNote when={'moved runs each time a column changes places, and landed when a move ends somewhere new. '
      + 'The effect runs each time the address changes, and the listener each time the reader goes Back or Forward.'}>
      The page hands each move to its store, the same one that holds the trades. When a move lands, it writes the new
      order into the address and marks the entry as its own, so a copied link opens with the same order and a whole
      drag is one step back. Whenever the reader arrives at an address, by a link, by switching builds, or by Back or
      Forward, the store takes the order from it. Only the page’s own writes are skipped, so a write still on its way
      can’t undo a quicker move. If the reader presses Back before React has drawn the landing, the address reads the
      same before and after, and the <Term word="effect">effect</Term> never runs. So the page also
      listens for the browser’s own Back and Forward and takes the order from the entry the reader lands
      on.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.unit(columnTraversalSource, 'export const useColumnTraversal')}/></code></pre>
    <PieceNote when="Runs each time the reader goes Back or Forward.">The browser’s Back and Forward. <code
      className="monospaced">popstate</code> fires on every traversal, even one React never draws, so the page reads
      the order from the entry it lands on.</PieceNote>
  </li>
</>;
