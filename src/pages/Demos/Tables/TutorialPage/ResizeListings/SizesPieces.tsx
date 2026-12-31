import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {World} from '@pages/Demos/readerSettings';
import {tableTutorials} from '../../partPages';
import ownSizesSource from '@components/DragSortableTable/measurement/ownSizes.ts?sample';
import selfMeasuresSource from '@components/DragSortableTable/measurement/selfMeasures.ts?sample';
import measuringRefSource from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?sample';
import measuredTableSource from '../../frame/vanilla/tableBehavior/measuredTable.ts?sample';

const sizesTaken: Record<World, ReactNode> = {
  react: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(selfMeasuresSource, 'const watched = '), lines.blank,
      ...carve.unit(selfMeasuresSource, 'const header = '), lines.blank,
      ...carve.unit(measuringRefSource, 'export const useMeasuringRef')
    ]}/></code></pre>
    <PieceNote when="Runs when the part is first drawn, and again each time its size changes.">Each part measures
      itself. A callback ref is a function React calls with the element once it is on the page. <code
      className="monospaced">useMeasuringRef</code> hands one back,
      and <code className="monospaced">watched</code> measures the element at once, then gives it
      a <code className="monospaced">ResizeObserver</code>, which the browser calls whenever the element’s size changes.
      Each call sends the new size to the table’s measures store, the store of sizes the survey in
      part {tableTutorials.ordinalOf('column')} read. It sits beside the one that holds a drag. The ref returns a
      function, and React calls it when the element leaves the page, so the observer stops. The header, its sort button
      and its handle measure themselves this way, and so do the grip that moves each row and the cell the grip sits in.
      The rows are drawn along with the headers, even while they wait for trades, so every size is in before a link’s
      shares arrive.</PieceNote>
  </li>,
  vanilla: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(measuredTableSource, 'const controls = '), lines.blank,
      ...carve.unit(measuredTableSource, 'const firstCellUnder = '), lines.blank,
      ...carve.unit(measuredTableSource, 'const grippedCellUnder = '), lines.blank,
      ...carve.unit(measuredTableSource, 'const of = ')
    ]}/></code></pre>
    <PieceNote when={'Runs each time the trader focuses or presses a handle, on every arrow key, and when a link ' +
      'brings shares.'}>The script measures the table when it needs the
      sizes. <code className="monospaced">of</code> takes the headers in the order they stand and asks each for its
      sizes: the header and its buttons. <code className="monospaced">namedSizes</code> files each answer under its
      column’s name. <code className="monospaced">controls</code> tells the two buttons apart by the handle’s <code
        className="monospaced">data-resize-handle</code> attribute. <code className="monospaced">firstCellUnder</code> finds the cell under a header in the first row of the body, and <code className="monospaced">grippedCellUnder</code> looks in it for the grip that moves the row. A column without a grip has nothing written for it, and counts 0. The answer has the sizes the arithmetic reads
      from the React world’s measures store, so both worlds share the arithmetic that follows.</PieceNote>
  </li>
};

export const SizesPieces: FC = () => {
  const {world} = useControls();
  return <>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(ownSizesSource, 'const pixels = '), lines.blank,
        ...carve.unit(ownSizesSource, 'const header = '), lines.blank,
        ...carve.unit(ownSizesSource, 'const width = '), lines.blank,
        ...carve.unit(ownSizesSource, 'const paddingBefore = ')
      ]}/></code></pre>
      <PieceNote when="Runs each time a header, one of its buttons, a row’s grip or the grip’s cell is measured.">What
        each part reports about itself. <code className="monospaced">getBoundingClientRect</code> asks the browser how
        big a box is. <code className="monospaced">header</code> takes the header’s width, and reads its padding and
        borders from <code className="monospaced">getComputedStyle</code>, the values in force once every rule
        applies. <code className="monospaced">width</code> is how wide one part is, such as a button or a row’s
        grip. <code className="monospaced">paddingBefore</code> is the space a cell keeps before its
        grip.</PieceNote>
    </li>
    {sizesTaken[world]}
  </>;
};
