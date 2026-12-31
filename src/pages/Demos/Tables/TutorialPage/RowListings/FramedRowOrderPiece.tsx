import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import framedRowOrderSource from '../../frame/vanilla/framedRowOrder.ts?sample';

export const FramedRowOrderPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedRowOrderSource, 'const connectsToPage')}/></code></pre>
  <PieceNote when="Runs when the page sends its choices, and each time a move lands.">The frame’s half. When the
    page sends its choices, the frame puts the rows in the order they carry. When a move lands, the frame tells the
    page the new order, and the page writes it into the address.</PieceNote>
</li>;
