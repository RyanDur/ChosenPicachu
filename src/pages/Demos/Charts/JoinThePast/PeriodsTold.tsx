import {FC} from 'react';
import {carve, lines, Snippet} from '../../Recipe';
import periodSource from '@pages/Demos/Market/periods.ts?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../charts-book';
import {periodsToldHeadingId} from '../periodsToldHeadingId';

export const PeriodsTold: FC = () => <section aria-labelledby={periodsToldHeadingId} className="exhibit-telling">
  <h3 id={periodsToldHeadingId} className="sub-title bold">Each period asks for its own candle size</h3>
  <p className="paragraph">A trader watching the last few minutes and one reading the whole week are asking different
    questions. The trader <DemoLink to={chartsBook.address(chartsBook.theWorkspace)}>picks the period</DemoLink>, and
    everything on the chart follows it.</p>
  <p className="paragraph">Each period has a length of time and a bucket length for a candle. The chart keeps the
    candles that opened within the period’s length of the newest one, so it holds at most the length divided by the
    bucket. The hour has candles of a minute, at most 60 of them. The day has candles of an hour, at most 24 of them.
    The week has candles of six hours, at most 28 of them.</p>
  <p className="paragraph">Choosing a period fetches the past again at that period’s candle size.</p>
  <Snippet label="TS" lines={[
    ...carve.unit(periodSource, 'const lengthsByPeriod'), lines.blank,
    ...carve.unit(periodSource, 'type Lengths'), lines.blank,
    ...carve.unit(periodSource, 'const perPeriod'), lines.blank,
    ...carve.unit(periodSource, 'const bucketMilliseconds'), lines.blank,
    ...carve.unit(periodSource, 'type Opened'), lines.blank,
    ...carve.unit(periodSource, 'const lastOf')
  ]}/>
</section>;
