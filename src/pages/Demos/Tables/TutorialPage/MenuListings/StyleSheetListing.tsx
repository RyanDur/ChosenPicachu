import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import columnHeaderCss from '@components/DragSortableTable/ColumnHeader.css?sample';
import menuCss from '@components/Menu/Menu.css?sample';
import placementCss from '../../../../../styles/placement.css?sample';

const resizePart = tableTutorials.ordinalOf('resize');

export const StyleSheetListing: FC = () => <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(columnHeaderCss, '.sortable .header-cell .menu-toggle {'), lines.blank,
      ...carve.unit(columnHeaderCss, '.sortable .header-cell .menu-toggle::before {'), lines.blank,
      ...carve.unit(columnHeaderCss, ".sortable [aria-sort='ascending'] .menu-toggle::before {"), lines.blank,
      ...carve.unit(columnHeaderCss, ".sortable [aria-sort='descending'] .menu-toggle::before {"), lines.blank,
      ...carve.elidedFrom(carve.unit(columnHeaderCss, '@media (pointer: coarse) {'), ':has(.resize-handle)',
        `/* … beside the resize handle of part ${resizePart} */`),
      lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="The rules never change. The picture changes when aria-sort does.">The menu’s button, and its
      picture. The button sits at the end of the header, halfway down. Its picture is a character the style sheet draws:
      two arrows when the rows are not ordered by the column, a triangle pointing up for ascending and down for
      descending. The style sheet picks it by reading <code className="monospaced">aria-sort</code> on the header. The
      script states which way the column is sorted, once, and the picture follows from that. Where the main pointer is a
      finger, the button is at least <code className="monospaced">--finger-reach</code> wide and tall, and sits at the
      bottom of the header.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(menuCss, '.menu {'), lines.blank,
      ...carve.unit(placementCss, '@position-try --at-the-foot-of-the-window {'), lines.blank,
      ...carve.unit(placementCss, '@position-try --in-the-middle-of-the-window {'), lines.blank,
      ...carve.unit(menuCss, '@supports not (position-area: block-end)')
    ]}/></code></pre>
    <PieceNote when="Never changes.">Where the menu opens. A popover opens in the middle of the window unless told
      otherwise, and <code className="monospaced">inset: auto</code> clears that. <code
      className="monospaced">position-area</code> places the menu against the button that opened it: below it, reaching
      back toward the start of the line. <code className="monospaced">position-try-fallbacks</code> lists the places
      to try next, in order, when the menu would run past the edge of the window. <code
      className="monospaced">flip-block</code> puts it above the button. The other two are named by the <code
      className="monospaced">@position-try</code> rules under it: the menu stands at the foot of the window, or in
      the middle and no taller than the window. There <code className="monospaced">overflow: auto</code> lets the
      reader scroll to the choices that don’t fit. The <code className="monospaced">@supports</code> block is for a
      browser without <code className="monospaced">position-area</code>: there the menu opens in the middle of the
      window. Where the main pointer is a finger, each choice is as tall as the button.</PieceNote>
  </li>
</AnnotatedListing>;
