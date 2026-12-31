import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import framedFillSource from '../../builds/StillTable/vanilla/framedFill.ts?sample';
import frameMessagesSource from '../../frame/useFrameMessages.ts?sample';
import frameNumberNoteSource from '../../builds/StillTable/StillTableBuild/FrameNumberNote.tsx?sample';

export const FrameMessagesPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(framedFillSource, 'const tellWords ='), lines.blank,
    ...carve.unit(framedFillSource, 'const pressing ='), lines.blank,
    ...lines.fromExhibit(carve.unit(frameMessagesSource, 'const hearing =')), lines.blank,
    ...carve.unit(frameNumberNoteSource, 'useFrameMessages({'), lines.blank,
    ...carve.unit(frameNumberNoteSource, 'const tellFrame =')
  ]}/></code></pre>
  <PieceNote when="Runs at each press, and whenever the numbers in the frame change.">The table is in a frame, and
    the address and the line are on the page around it, so the two send each other messages. Any window that can
    reach the page can send it a message too, so the page first checks that this one came from its own frame, and from
    the site’s own origin, the scheme, host and port its address starts with. The frame says which number was pressed
    and the words for it. The page puts the number in the address and writes the words under the table. When the frame
    loads, and when the reader goes Back, the page tells the frame which number the address holds.</PieceNote>
</li>;
