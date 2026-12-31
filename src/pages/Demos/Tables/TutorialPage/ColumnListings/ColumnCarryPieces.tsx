import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '@pages/Demos/Charts/partPages';
import dragsSource from '@components/DragSortableTable/model/drags.ts?sample';
import dragSortableSource from '../../frame/vanilla/dragSortable.ts?sample';
import carrySource from '../../frame/vanilla/tableMoves/carry.ts?sample';
import columnMovesSource from '../../frame/vanilla/tableMoves/columnMoves.ts?sample';
import {tablesBook} from '../../partPages';

export const ColumnCarryPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.elided(carve.unit(carrySource, 'const move = ('),
      'row: ({held, survey: surveyed})', '}));', `// … the rows, from part ${tablesBook.ordinalOf('row')}`)}/></code></pre>
    <PieceNote when="Runs on every move of the pointer while a header is held.">Each move of the held
      pointer. It records how far the pointer has drifted, then asks <code
      className="monospaced">survey.columnUnder</code> which column is under it. When a neighbor gives way, <code
      className="monospaced">columnMoves.beside</code> below moves the column. <DemoLink
      to={chartsBook.addressOf('the-workspace')}><code
        className="monospaced">unions.caseOf</code></DemoLink> reads the drag’s <code
      className="monospaced">type</code> and runs the case named for it, a column or a row.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(dragSortableSource, 'const hand = tableStore();', 'const hand = tableStore();'), lines.blank,
      ...carve.unit(columnMovesSource, 'const walkTo = ('), lines.blank,
      ...carve.unit(dragsSource, 'const anyHeld = '), lines.blank,
      ...carve.unit(columnMovesSource, 'const beside = ('), lines.blank,
      ...carve.elided(carve.unit(carrySource, 'const tellLanding = ('), 'row: (carried)', '});',
        `// … the rows, from part ${tablesBook.ordinalOf('row')}`), lines.blank,
      ...carve.unit(carrySource, 'const drop = (')
    ]}/></code></pre>
    <PieceNote when={'The store is built once, when the frame loads. The rest runs each time a column changes '
      + 'places, and once more when the pointer is let go.'}>When a neighbor gives
      way. <code className="monospaced">beside</code> records the
      crossing in the table’s own store, made as <code className="monospaced">hand</code>, which moves the order in
      hand. That store holds only what the trader does to the table, and part {tablesBook.ordinalOf('resize')} shows
      its reducer. The trades, and the order the page shows, stay in the page’s store. The table then sends a <code
        className="monospaced">column-moved</code> event with the column’s name and its new place.
      The table’s store also works out which columns were passed and how far each one slides. The script writes that
      on their cells as classes and custom properties. A custom property is a value set by name on an element and read
      back in the style sheet, which slides the cells. When the pointer is let go, the table
      raises <code className="monospaced">column-landed</code>, but only when the order differs from the one the drag
      began with. An arrow key’s move always ends in a new place, so it raises one each time. If the page’s order
      changes while the column is held, the table lets it go and raises nothing. While the pointer holds a column, the
      arrow keys move no column, so only one gesture changes the order at a time.</PieceNote>
  </li>
</>;
