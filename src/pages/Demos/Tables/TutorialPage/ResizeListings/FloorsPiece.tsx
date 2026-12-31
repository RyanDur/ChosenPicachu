import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import sharesSource from '@components/DragSortableTable/model/shares.ts?sample';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';

const floorsTiming = 'floors runs each time the trader focuses or presses a handle, on every arrow key, and when a link '
  + 'brings shares. floorOf runs on every trade.';

export const FloorsPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(sharesSource, 'const SLIMMEST'), lines.blank,
    ...carve.unit(measuresSource, 'const controlsWidth = '), lines.blank,
    ...carve.unit(measuresSource, 'const roomForRowGrip = '), lines.blank,
    ...carve.unit(measuresSource, 'const roomForButtons = '), lines.blank,
    ...carve.unit(sharesSource, 'const floorShare = '), lines.blank,
    ...carve.unit(measuresSource, 'const floors = '), lines.blank,
    ...carve.unit(measuresSource, 'const sharesAndFloors = '), lines.blank,
    ...carve.unit(sharesSource, 'const floorOf = ')
  ]}/></code></pre>
  <PieceNote when={floorsTiming}>How narrow a column may go. <code
    className="monospaced">controlsWidth</code> adds up the widths of a header’s buttons. The grip that moves a row
    is a button of its column too, and <code className="monospaced">roomForRowGrip</code> adds its width to the
    padding before it. The grip sits below the header, never beside its buttons,
    so <code className="monospaced">roomForButtons</code> takes the wider of the two, not their
    sum. <code className="monospaced">floors</code> adds the header’s borders. Those borders and the padding come
    from <code
    className="monospaced">header</code> above. <code className="monospaced">floorShare</code> takes the wider of
    the two, the buttons or the padding, and turns it into a share. The name has no part in it, so a column can
    narrow past its name, which then ends in an ellipsis. <code className="monospaced">floorOf</code> is the floor
    that is used: that share, or 5% of the table when that is
    more. <code className="monospaced">sharesAndFloors</code> gives a handle the shares and the floors together, or
    nothing while a header’s size is still missing.</PieceNote>
</li>;
