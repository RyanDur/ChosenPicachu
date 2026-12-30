import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing} from '../../tutorial/AnnotatedListing';
import tracksSource from '@components/market/plainTypeScript/tracks.ts?sample';
import coinbaseWithTypeScriptAloneSource from '@components/market/plainTypeScript/coinbaseWithTypeScriptAlone.ts?sample';
import streamSource from '@components/market/plainTypeScript/streamWithTypeScriptAlone.ts?sample';

export const TypeScriptAloneListing: FC = () => <AnnotatedListing heading="Script · the steps, in order">
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.between(tracksSource, 'export type Track<T>', 'const failed: Track<never>')}/></code></pre>
    <p className="note paragraph">The two tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(tracksSource, 'const bind')}/></code></pre>
    <p className="note paragraph">The switch between the tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, 'type SocketState'), lines.blank,
      ...carve.unit(streamSource, 'const socketAt'), lines.blank,
      ...carve.between(streamSource, 'const connection = store', 'const connection = store')
    ]}/></code></pre>
    <p className="note paragraph">Open.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(streamSource, "socket.addEventListener('open'")}/></code></pre>
    <p className="note paragraph">Subscribe.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, "socket.addEventListener('message'"), lines.blank,
      ...carve.unit(coinbaseWithTypeScriptAloneSource, 'const decodeTrade')
    ]}/></code></pre>
    <p className="note paragraph">Receive.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const parsed')}/></code></pre>
    <p className="note paragraph">Check 1: is it JSON?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const matched')}/></code></pre>
    <p className="note paragraph">Check 2: is it a match?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const toTrade')}/></code></pre>
    <p className="note paragraph">Check 3: are its numbers real?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, "if (socket.type === 'failed')"), lines.blank,
      ...carve.unit(streamSource, "socket.addEventListener('close'")
    ]}/></code></pre>
    <p className="note paragraph">Fail.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(streamSource, 'return () => {', '};')}/></code></pre>
    <p className="note paragraph">Stop.</p>
  </li>
</AnnotatedListing>;
