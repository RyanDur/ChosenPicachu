import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '@pages/Demos/Charts/partPages';
import {PartLink} from '@pages/Demos/ZIndex/partLinks';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import sortMenuSource from '@components/DragSortableTable/SortMenu.tsx?sample';

const resizePart = tableTutorials.ordinalOf('resize');
const sharedMenuPart = chartsBook.ordinalOf(chartsBook.workspacePart);

export const SortMenuPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={
    carve.between(sortMenuSource, 'export const SortMenu', '</>;\n};')}/></code></pre>
  <PieceNote when="Drawn once for each header. The click runs each time the trader chooses.">The menu, <code
    className="monospaced">SortMenu</code>. <code className="monospaced">Menu</code> is the shared menu
    from <DemoLink to={chartsBook.address(chartsBook.workspacePart)}>Charts part {sharedMenuPart}</DemoLink>,
    and <code className="monospaced">choosable</code> is the class that gives its choices one look. Each
    choice is an li holding a button, and what the button does when pressed is the sort
    menu’s own. The button’s ref measures how wide the button is, so that
    in <DemoLink to={tableTutorials.addressOf('resize')}>part {resizePart}</DemoLink>, {tableTutorials.nameOf('resize')},
    the trader can’t narrow a column past it. The button names the menu with <code
    className="monospaced">popoverTarget</code> and the menu has <code
    className="monospaced">popover="auto"</code>, so the browser opens it and closes it. The z-index
    part <PartLink part="why-the-popover-wins"/> teaches popovers. The header is also what the trader drags, so both
    stop <code className="monospaced">pointerdown</code> from reaching it, and a press on the menu does not lift the
    column. Each choice is a button that hides the menu with <code
    className="monospaced">popoverTargetAction="hide"</code>. On a click it tells the page through <code
    className="monospaced">onSorted</code>, and records the choice in the table’s own store for the
    report.</PieceNote>
</li>;
