import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';
import heldWidthsSource from '@components/DragSortableTable/model/heldWidths.ts?sample';
import columnResizesSource from '@components/DragSortableTable/model/columnResizes.ts?sample';
import dragSortableSource from '../../frame/vanilla/dragSortable.ts?sample';
import framedSharesSource from '../../frame/vanilla/framedShares.ts?sample';

export const FramedSharesPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(framedSharesSource, 'const connectsToPage = '), lines.blank,
    ...carve.unit(columnResizesSource, 'const finished = '), lines.blank,
    ...carve.between(dragSortableSource, 'hand.subscribe((previous, current) =>\n    columnResizes.finished',
      'hand.dispatch(tableActions.widthsForgotten()));'), lines.blank,
    ...carve.unit(measuresSource, 'const floorsOrNone = '), lines.blank,
    ...carve.unit(heldWidthsSource, 'const give = ')
  ]}/></code></pre>
  <PieceNote when={'Runs when the page sends its choices, when the reader goes Back or Forward, and each time a ' +
    'resize ends with a new share.'}>The frame’s half. When a resize ends with a new report, the frame tells the
    page the shares, and the page writes them into the address, so a copied link opens with the same widths. When
    the page sends shares, the frame gives them to the table’s store. The link may come from a wider window,
    so <code
      className="monospaced">give</code> first raises any column that is under its floor here. If the window narrows
    later, the shares stay as they are. When the page says the address has none, the store forgets its own, and
    the style sheet’s widths come back.</PieceNote>
</li>;
