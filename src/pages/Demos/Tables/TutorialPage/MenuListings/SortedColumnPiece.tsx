import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import frameMenusSource from '../../frame/vanilla/tableBehavior/sortMenus.ts?sample';
import orderingBootSource from '../../frame/vanilla/ordering/orderingBoot.ts?sample';

const rowPart = tableTutorials.ordinalOf('row');

export const SortedColumnPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.between(orderingBootSource, "table.addEventListener('sorted'", "table.addEventListener('sorted'"),
    lines.blank,
    ...carve.unit(frameMenusSource, 'const announce = ('), lines.blank,
    ...carve.unit(frameMenusSource, 'const sortOf = ('), lines.blank,
    ...carve.unit(frameMenusSource, 'const announceChanged = (')
  ]}/></code></pre>
  <PieceNote when={'The listener runs each time the trader chooses. announceChanged runs each time the state ' +
    'changes.'}>The page’s answer, and the header’s. The page listens for <code
      className="monospaced">sorted</code> and dispatches the action above. After the store changes, <code
      className="monospaced">reseat</code>, from part {rowPart}, moves the rows into the new order. Then <code
      className="monospaced">announceChanged</code> compares the column the rows were ordered by, and which way,
    with the column and the way now. If either changed, <code className="monospaced">announce</code> writes <code
      className="monospaced">aria-sort</code>, the attribute that tells a screen reader a column is sorted and which
    way, on that header and takes it off the others.</PieceNote>
</li>;
