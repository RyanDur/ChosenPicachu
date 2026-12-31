import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {MdnLink} from '@components/MdnLink';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import tableBuildCss from '../../builds/TableBuild.css?sample';
import tableRoomCss from '../../TableRoom.css?sample';
import {tableTutorials} from '../../partPages';

export const DealtStyleSheetListing: FC = () => <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.between(tableBuildCss, '.still-table {', 'min-width: 60.6rem;'),
      lines.plain('  }'), lines.aside('  /* … the cells and the widths, below */'), lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="Never changes."><code className="monospaced">table-layout: fixed</code> tells the browser to take
      each column’s width from the header row and keep it. The columns then hold still while the numbers in them
      change. The table is never narrower than <code className="monospaced">min-width</code>. In a narrower space the
      section scrolls sideways.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={carve.between(tableBuildCss, '.lookback { width', '.change { width')}/>
    </code></pre>
    <PieceNote when="Never changes.">The width each column opens at, as a share of the table. The widths are in the
      style sheet because a width is layout, and the HTML holds only the data.
      Part {tableTutorials.ordinalOf('resize')}’s table opens at widths of its own, sized for headers that carry a menu
      and a handle.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={carve.between(tableBuildCss, '.body .cell {', '}')}/></code></pre>
    <PieceNote when="Never changes.">What a cell does with a number longer than its column: it keeps to one line and
      cuts the number short, with three dots where it was cut.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.between(tableBuildCss, '  .cell {', 'text-align: left;'), lines.plain('}'), lines.blank,
      ...carve.between(tableBuildCss, '.cell.numbers-lined-up {', '}'), lines.blank,
      ...carve.between(tableBuildCss, '.fancy-table .header-cell.numbers-lined-up {', '}'), lines.blank,
      ...carve.between(tableRoomCss, '.table-room {', '}'), lines.blank,
      ...carve.unit(tableBuildCss, '@container table-room (width <= 700px)')
    ]}/></code></pre>
    <PieceNote when="Never changes.">Where the words sit in each cell: the room around them, the height of the header
      row, the lookbacks against the start of their column, and the numbers against the end of theirs, so their digits
      line up. When the box that holds the table is 700px wide or narrower, the cells and the number headers keep less
      room. <MdnLink path="Web/CSS/container"><code className="monospaced">container</code></MdnLink> gives that box a
      name, <code className="monospaced">table-room</code>, and lets a rule ask its width. <MdnLink
      path="Web/CSS/@container"><code className="monospaced">@container</code></MdnLink> is the rule that asks. A media
      query would ask the window instead. In React the window around the table wears the class, and in vanilla the
      frame’s body does, so the table reads the same in either world.</PieceNote>
  </li>
</AnnotatedListing>;
