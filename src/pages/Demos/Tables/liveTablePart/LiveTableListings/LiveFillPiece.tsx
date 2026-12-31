import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import liveFillSource from '../../builds/LiveTable/vanilla/liveFill.ts?sample';

export const LiveFillPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(liveFillSource, 'const tellPage ='), lines.blank,
    ...carve.unit(liveFillSource, 'const tellPageOfChange ='), lines.blank,
    ...carve.unit(liveFillSource, 'const answersPage ='), lines.blank,
    ...carve.unit(liveFillSource, 'const fill =')
  ]}/></code></pre>
  <PieceNote when="Runs once, when the frame loads. What it subscribes runs each time the state changes.">The frame
    builds a store of its own over a socket of its own, with the same code that builds the React build’s store. Only
    what subscribes to it differs. <code className="monospaced">browserClock.now</code> gives the time on the
    reader’s clock. Each time the state changes, it writes the rows. When what it holds changes, it tells its page,
    for the path above the window and the line under the table, and it answers its page’s ask once the frame has
    loaded. It says under the table when the feed stopped or the market refused the recent past.</PieceNote>
</li>;
