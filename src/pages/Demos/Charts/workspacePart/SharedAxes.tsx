import {FC} from 'react';
import {carve, lines, Snippet} from '@components/samples';
import candlesSource from '../Candles/Candles.tsx?sample';

const sameAxesHeadingId = 'use-the-same-axes';

export const SharedAxes: FC = () => <section aria-labelledby={sameAxesHeadingId} className="exhibit-telling">
  <h3 id={sameAxesHeadingId} className="sub-title bold">Use the same axes</h3>
  <p className="paragraph">The same <code className="monospaced">Axes</code> wraps the live candles chart. Its prices
    come from the highest high and the lowest low of the candles on show, and its time marks follow the period, as on
    the price line.</p>
  <p className="paragraph"><code className="monospaced">Axes</code> does one job, so every chart that has that job
    uses it.</p>
  <Snippet label="TS" lines={[
    ...carve.between(candlesSource, 'const extent = axisExtent.ofCandles', 'const extent = axisExtent.ofCandles'),
    lines.blank,
    ...carve.elided(carve.between(candlesSource, '<ChartAxesContext.Provider', '</ChartAxesContext.Provider>'),
      '<ShapedCandlesContext.Provider', '</Axes>', '{/* …the candles */}')
  ]}/>
</section>;
