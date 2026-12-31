import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import framedOrderingSource from '../../frame/vanilla/ordering/framedOrdering.ts?sample';

export const FramedOrderingPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedOrderingSource, 'const connectsToPage')}/></code></pre>
  <PieceNote when={'Runs when the page sends its choices or the reader goes Back or Forward, each time the trader ' +
    'chooses, and when a row is carried back to where it began.'}>The frame’s half. When the page sends an ordering,
    the frame orders the rows by it. When the trader chooses, the frame tells the page, and the page writes the
    ordering into the address, or takes it out on a reset. A row carried away and back has still ended the ordering,
    so the frame tells the page the order its rows are in, and the page takes the ordering out of the
    address.</PieceNote>
</li>;
