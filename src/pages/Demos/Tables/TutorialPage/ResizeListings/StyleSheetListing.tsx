import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import tableCss from '@components/DragSortableTable/Table.css?sample';

export const StyleSheetListing: FC = () => <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(tableCss, '.resize-handle {'), lines.blank,
      ...carve.unit(tableCss, '.fancy-table.apportioned .header-cell.shared {'), lines.blank,
      ...carve.unit(tableCss, '@media (pointer: fine) {\n  .resize-handle {'), lines.blank,
      ...carve.unit(tableCss, '@media (pointer: coarse) {\n  .resize-handle {')
    ]}/></code></pre>
    <PieceNote when="The rules never change. A column’s width changes when --share does.">The handle, and the width. The
      handle is laid over the end of its header, from top to bottom, and its <code
      className="monospaced">::after</code> is the bar the trader sees. <code
      className="monospaced">touch-action: none</code> keeps a finger’s drag from scrolling the page, and the
      cursor shows a column being resized. The rule for <code
      className="monospaced">shared</code> is where the layout happens: the header’s width is whatever <code
      className="monospaced">--share</code> says. The table’s layout is fixed, so the browser takes each column’s width
      from its header and not from what the cells hold. The script supplied the number and the style sheet lays the
      column out. The two media queries give the handle more room to press: a little for a mouse, and a finger’s reach
      along the bottom of the header for a finger.</PieceNote>
  </li>
</AnnotatedListing>;
