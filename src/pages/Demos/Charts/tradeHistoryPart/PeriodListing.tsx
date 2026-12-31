import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../tutorial/AnnotatedListing';
import periodSource from '@components/market/candles/periods.ts?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../partPages';
import {pieceTimings} from '../pieceTimings';
import {periodListingHeadingId} from './periodListingHeadingId';

export const PeriodListing: FC = () => <section aria-labelledby={periodListingHeadingId} className="exhibit-telling">
  <h3 id={periodListingHeadingId} className="sub-title bold">Each period asks for its own candle size</h3>
  <p className="paragraph">A trader watching the last few minutes and one reading the whole week are asking different
    questions. The trader <DemoLink to={chartsBook.address(chartsBook.workspacePart)}>picks the period</DemoLink>, and
    everything on the chart follows it.</p>
  <AnnotatedListing heading={listingHeadings.script}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(periodSource, 'type Lengths'), lines.blank,
        ...carve.unit(periodSource, 'type TimedEntry')
      ]}/></code></pre>
      <PieceNote when={pieceTimings.never}>The types. <code className="monospaced">Lengths</code> is what the page keeps
        for each period: how long one bucket is, and how long the whole period is. <code
        className="monospaced">TimedEntry</code> is anything with an opening time, such as a candle.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(periodSource, 'const lengthsByPeriod'), lines.blank,
        ...carve.unit(periodSource, 'const perPeriod'), lines.blank,
        ...carve.unit(periodSource, 'const bucketSeconds'), lines.blank,
        ...carve.unit(periodSource, 'const lengthMilliseconds'), lines.blank,
        ...carve.unit(periodSource, 'const bucketMilliseconds')
      ]}/></code></pre>
      <PieceNote when={pieceTimings.once}>Each period has a length of time and a bucket length
        for a candle. The hour has candles of a minute, the day candles of an hour, and the week candles of
        six hours. <code className="monospaced">timeLengths</code> is the site’s own list of how long a second, a
        minute, an hour, a day and a week are. Choosing a period fetches the past again at that period’s candle
        size. <code className="monospaced">perPeriod</code> makes one list from the table for each thing the rest of the
        code asks: the bucket in seconds for the exchange, the bucket in milliseconds for the charts, and the period’s
        length for both.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(periodSource, 'const lastOf')}/></code></pre>
      <PieceNote when="Runs each time a chart works out its buckets.">The chart keeps the candles that opened within
        the period’s length of the newest one, so it holds at most the length divided by the bucket: 60 for the hour,
        24 for the day and 28 for the week.</PieceNote>
    </li>
  </AnnotatedListing>
</section>;
