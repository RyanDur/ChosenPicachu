import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?sample';

const columnPart = tableTutorials.ordinalOf('column');

export const StyleSheetListing: FC = () => <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(rowGripCss, '.sortable .grip {'), lines.blank,
      ...carve.unit(rowGripCss, '@media (pointer: coarse) {')
    ]}/></code></pre>
    <PieceNote when="Never changes.">The grip’s size. It is a small square with its picture centered. The media query
      asks whether the main pointer is coarse, which is true of a finger. Then the grip is at least <code
      className="monospaced">--finger-reach</code> wide and tall, so a finger can land on it. The open and closed hand,
      and <code className="monospaced">touch-action: none</code>, come from <code
      className="monospaced">grabbable</code>, the class from part {columnPart}.</PieceNote>
  </li>
</AnnotatedListing>;
