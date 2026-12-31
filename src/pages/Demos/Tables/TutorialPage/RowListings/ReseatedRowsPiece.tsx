import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import frameRowsSource from '../../frame/vanilla/tableBehavior/rows.ts?sample';

export const ReseatedRowsPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(frameRowsSource, 'const reseat = (')}/></code></pre>
  <PieceNote when="Runs each time the state changes.">Moves the rows. <code
    className="monospaced">standing</code> is the order the store now holds, and if the page already matches
    it, <code className="monospaced">reseat</code> leaves. Otherwise it puts each <code
    className="monospaced">tr</code> at its place with <code className="monospaced">insertBefore</code>, which
    moves a row that is already on the page. A browser takes the focus from an element when it is moved, so <code
    className="monospaced">focusKeeper.during</code> gives it back to the grip that had it. Last, each grip’s name
    is rewritten to its new place, such as “move row 2”, and only when it differs.</PieceNote>
</li>;
