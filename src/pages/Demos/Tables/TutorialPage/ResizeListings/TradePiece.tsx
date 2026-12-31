import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import sharesSource from '@components/DragSortableTable/model/shares.ts?sample';

export const TradePiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(sharesSource, 'const traded = '), lines.blank,
    ...carve.unit(sharesSource, 'const neighborOf = ')
  ]}/></code></pre>
  <PieceNote when="Runs on every move of a held handle, and on every arrow key.">The trade. The table keeps its
    width, so a column widens only by taking from a neighbor. <code className="monospaced">given</code> is how much
    changes hands: the amount asked for, cut so that neither column goes under its floor. The column gains it and
    the neighbor gives it up, so the shares still add up to
    100. <code className="monospaced">neighborOf</code> picks the neighbor: the next column, or the one before for
    the last column.</PieceNote>
</li>;
