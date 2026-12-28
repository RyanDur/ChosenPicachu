import {FC} from 'react';
import {AnnotatedListing, carve, InkedLines, lines, pieceNoteLook} from '../../Recipe';
import historySource from '../../Market/coinbase-history.ts?sample';
import aloneSource from '../../Market/historyWithTypeScriptAlone.ts?sample';

export const TypeScriptAlonePastListing: FC = () => <AnnotatedListing heading="Script · the steps, in order">
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.between(aloneSource, 'export type Fetched<T>', 'const failed = ')}/>
    </code></pre>
    <p className={pieceNoteLook}>The two tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(aloneSource, 'const bind = ')}/></code></pre>
    <p className={pieceNoteLook}>The switch between the tracks.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(historySource, 'const periodQuery')}/></code></pre>
    <p className={pieceNoteLook}>Ask.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(aloneSource, 'const periodCandles')}/></code></pre>
    <p className={pieceNoteLook}>The chain.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(aloneSource, 'const requested = ')}/></code></pre>
    <p className={pieceNoteLook}>Check 1: did the request reach the exchange?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(aloneSource, 'const answered = ')}/></code></pre>
    <p className={pieceNoteLook}>Check 2: did the exchange say yes?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(aloneSource, 'const body = ')}/></code></pre>
    <p className={pieceNoteLook}>Check 3: is the body JSON?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
      ...carve.unit(aloneSource, 'const rows = '),
      lines.blank,
      ...carve.unit(historySource, 'const CandleFields'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowDecoder'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowsDecoder')
    ]}/></code></pre>
    <p className={pieceNoteLook}>Check 4: is it rows of six numbers?</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
      ...carve.unit(historySource, 'const toCandle = '),
      lines.blank,
      ...carve.unit(historySource, 'const toCandles = ')
    ]}/></code></pre>
    <p className={pieceNoteLook}>Name the numbers.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
      ...carve.unit(aloneSource, 'const stopper = '),
      ...carve.unit(aloneSource, 'void periodCandles(base, product')
    ]}/></code></pre>
    <p className={pieceNoteLook}>Use it, or fail.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(aloneSource, 'return () => stopper.abort();')}/></code></pre>
    <p className={pieceNoteLook}>Stop.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.between(aloneSource, 'const first = ', 'first.openedAt;')}/>
    </code></pre>
    <p className={pieceNoteLook}>The cut: the moment the live candles begin.</p>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(aloneSource, 'return periods.lastOf')}/></code></pre>
    <p className={pieceNoteLook}>The join.</p>
  </li>
</AnnotatedListing>;
