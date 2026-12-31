import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import arrangedRowsTableSource from '../../builds/ArrangedRowsTable/ArrangedRowsTable.tsx?sample';
import keptRowsSource from '../../keptArrangement/useKeptRows.ts?sample';

const columnPart = tableTutorials.ordinalOf('column');

export const KeptRowsPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.elided(carve.between(arrangedRowsTableSource, '<Body onRowMoved', '</Body>'),
      '<Cell column="trades"', '</Row>', '{/* … one Cell for each measure */}'), lines.blank,
    ...carve.between(keptRowsSource, 'moved: ({row, to, standing}', 'landed: ({standing: landing}')
  ]}/></code></pre>
  <PieceNote when={'The body is drawn each time the rows change. moved runs each time a row changes places, and ' +
    'landed when a move ends in a new place.'}>The body, and the page’s answer. The table draws one <code
      className="monospaced">Row</code> for each row the read handed it, in that order. Each <code
      className="monospaced">Row</code> has its lookback’s key as its React key, so when the order changes React
    moves the rows that are already on the page and makes no new ones. When the table says a row moved, the page
    dispatches the action above to the store that holds the trades. When the move lands, the page writes the new
    order into the address, as it did for the columns in part {columnPart}.</PieceNote>
</li>;
