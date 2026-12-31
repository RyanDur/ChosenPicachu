import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import heldWidthsSource from '@components/DragSortableTable/model/heldWidths.ts?sample';
import columnResizesSource from '@components/DragSortableTable/model/columnResizes.ts?sample';
import resizeDispatchSource from '@components/DragSortableTable/ResizeHandle/resizeDispatch.ts?sample';
import keptSharesSource from '../../builds/WidenedColumnsTable/useKeptShares.ts?sample';

export const KeptSharesPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(columnResizesSource, 'const finished = '), lines.blank,
    ...carve.unit(resizeDispatchSource, 'const reporting = '), lines.blank,
    ...carve.unit(keptSharesSource, 'export const useKeptShares'), lines.blank,
    ...carve.unit(heldWidthsSource, 'const give = ')
  ]}/></code></pre>
  <PieceNote when={'reporting runs on every dispatch from a handle. giveShares runs when the page arrives, when the ' +
    'shares in the address change, and when the reader goes Back or Forward.'}>The page’s answer. <code
      className="monospaced">reporting</code> dispatches to the table’s store, and when that ended a resize with a
    new report it hands the page the shares. The page writes them into the address, so a copied link opens with the
    same widths. Going the other way, <code className="monospaced">giveShares</code> takes the shares in the address
    to the table’s store. The link may come from a wider window, so <code className="monospaced">give</code> first
    raises any column that is under its floor here. If the window narrows later,
    the shares stay as they are. When the address has no shares the store forgets its own, and the style sheet’s
    widths come back.</PieceNote>
</li>;
