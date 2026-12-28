import {FC} from 'react';
import {AnnotatedListing, carve, InkedLines, lines, pieceNoteLook} from '../../Recipe';
import tracksSource from '../../Market/tracks.ts?sample';
import coinbaseWithTypeScriptAloneSource from '../../Market/coinbaseWithTypeScriptAlone.ts?sample';
import streamSource from '../../Market/streamWithTypeScriptAlone.ts?sample';

export const TypeScriptAloneListing: FC = () => <AnnotatedListing heading="Script · the steps, in order">
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS"
      lines={carve.between(tracksSource, 'export type Track<T>', 'const failed: Track<never>')}/></code></pre>
    <p className={pieceNoteLook}>The two tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(tracksSource, 'const bind')}/></code></pre>
    <p className={pieceNoteLook}>The switch between the tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, 'type SocketState'), lines.blank,
      ...carve.unit(streamSource, 'const socketAt'), lines.blank,
      ...carve.between(streamSource, 'const connection = store', 'const connection = store')
    ]}/></code></pre>
    <p className={pieceNoteLook}>Open.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(streamSource, "socket.addEventListener('open'")}/></code></pre>
    <p className={pieceNoteLook}>Subscribe.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, "socket.addEventListener('message'"), lines.blank,
      ...carve.unit(coinbaseWithTypeScriptAloneSource, 'const decodeTrade')
    ]}/></code></pre>
    <p className={pieceNoteLook}>Receive.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const parsed')}/></code></pre>
    <p className={pieceNoteLook}>Check 1: is it JSON?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const matched')}/></code></pre>
    <p className={pieceNoteLook}>Check 2: is it a match?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const toTrade')}/></code></pre>
    <p className={pieceNoteLook}>Check 3: are its numbers real?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, "if (socket.type === 'failed')"), lines.blank,
      ...carve.unit(streamSource, "socket.addEventListener('close'")
    ]}/></code></pre>
    <p className={pieceNoteLook}>Fail.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.between(streamSource, 'return () => {', '};')}/></code></pre>
    <p className={pieceNoteLook}>Stop.</p>
  </li>
</AnnotatedListing>;
