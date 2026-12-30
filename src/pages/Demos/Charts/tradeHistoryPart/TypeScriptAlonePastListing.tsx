import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing} from '../../tutorial/AnnotatedListing';
import historySource from '@components/market/coinbaseHistory.ts?sample';
import plainHistorySource from '@components/market/plainTypeScript/plainHistory.ts?sample';

export const TypeScriptAlonePastListing: FC = () => <AnnotatedListing heading="Script · the steps, in order">
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(plainHistorySource, 'export type FetchResult<T>', 'const failed = ')}/>
    </code></pre>
    <p className="note paragraph">The two tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(plainHistorySource, 'const bind = ')}/></code></pre>
    <p className="note paragraph">The switch between the tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(historySource, 'const periodQuery')}/></code></pre>
    <p className="note paragraph">Ask.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(plainHistorySource, 'const periodCandles')}/></code></pre>
    <p className="note paragraph">The chain.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(plainHistorySource, 'const requested = ')}/></code></pre>
    <p className="note paragraph">Check 1: did the request reach the exchange?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(plainHistorySource, 'const answered = ')}/></code></pre>
    <p className="note paragraph">Check 2: did the exchange say yes?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(plainHistorySource, 'const body = ')}/></code></pre>
    <p className="note paragraph">Check 3: is the body JSON?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(plainHistorySource, 'const rows = '),
      lines.blank,
      ...carve.unit(historySource, 'const CandleFields'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowDecoder'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowsDecoder')
    ]}/></code></pre>
    <p className="note paragraph">Check 4: is it rows of six numbers?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(historySource, 'const toCandle = '),
      lines.blank,
      ...carve.unit(historySource, 'const toCandles = ')
    ]}/></code></pre>
    <p className="note paragraph">Name the numbers.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(plainHistorySource, 'const stopper = '),
      ...carve.unit(plainHistorySource, 'void periodCandles(base, product')
    ]}/></code></pre>
    <p className="note paragraph">Use it, or fail.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(plainHistorySource, 'return () => stopper.abort();')}/></code></pre>
    <p className="note paragraph">Stop.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(plainHistorySource, 'const first = ', 'first.openedAt;')}/>
    </code></pre>
    <p className="note paragraph">The cut: the moment the live candles begin.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(plainHistorySource, 'return periods.lastOf')}/></code></pre>
    <p className="note paragraph">The join.</p>
  </li>
</AnnotatedListing>;
