import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import numberCellSource from '../../frame/vanilla/tableBehavior/numberCell.ts?sample';

export const NumberCellPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(numberCellSource, 'const write =')}/></code></pre>
  <PieceNote when="Runs for each cell, each time the state changes.">A cell is written only when its number or
    its mark changed. The mark is <code className="monospaced">data-ticked</code>, and the word a screen reader
    says.</PieceNote>
</li>;
