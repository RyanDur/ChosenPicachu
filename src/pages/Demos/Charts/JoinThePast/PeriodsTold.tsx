import {FC} from 'react';
import {ClassGloss} from '@pages/Demos/Accordions';
import {PartLink} from '@pages/Demos/ZIndexDemo';
import {carve, lines, Mdn, Snippet} from '../../Recipe';
import periodSource from '@pages/Demos/Market/periods.ts?sample';
import periodMenuSource from '../PeriodMenu.tsx?sample';
import {periodsToldHeadingId} from '../periodsToldHeadingId';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../charts-book';

export const PeriodsTold: FC = () => <section aria-labelledby={periodsToldHeadingId} className="exhibit-telling">
  <h3 id={periodsToldHeadingId} className="sub-title bold">What each period asks the exchange for</h3>
  <p className="paragraph">A trader watching the last few minutes and one reading the whole week are asking different
    questions. The trader picks the period, and everything on the chart follows it.</p>
  <p className="paragraph">The period menu sits on the <DemoLink to={chartsBook.address('price')}>price line</DemoLink> and
    the <DemoLink to={chartsBook.address('candles')}>candle chart</DemoLink>, later in the book. It is a <Mdn
    path="Web/API/Popover_API">popover</Mdn>, the kind of menu taught in the z-index part <PartLink
    part="why-the-popover-wins"/>.</p>
  <p className="paragraph">Each period has a length of time, a bucket length for a candle, and its own spacing for the
    marks on the time axis. The chart keeps the candles that opened within the period’s length of the newest one, so it
    holds at most the length divided by the bucket. The hour has candles of a minute, at most 60 of them, marked every
    ten minutes. The day has candles of an hour, at most 24 of them, marked every four hours. The week has candles of
    six hours, at most 28 of them, marked every two days.</p>
  <p className="paragraph">Choosing a period fetches the past again at that period’s candle size.</p>
  <p className="paragraph">When a reader first arrives, the page is already drawn, made when the site was built, and its
    script hasn’t run yet. The browser could open the menu then, since a popover needs no script, but choosing a period
    needs the script, so until then the menu’s button is disabled. <code className="monospaced">useHydrated()</code> answers
    false until the page’s script first runs, and true from then on.</p>
  <p className="paragraph">The choice is written into the address, in its <code
    className="monospaced">demos-charts</code> value, so a link opens the chart at the same period. <code
    className="monospaced">candles:day</code> is the candle chart at a day, and a chart at the hour, the default, is
    written as its kind alone.</p>
  <p className="paragraph">The period menu is built from Menu, Entry and Item. Each is a component, a function that
    writes a piece of the page, as taught in the z-index part <PartLink part="why-the-popover-wins"/>. They write a
    menu, an li, which is one item of a list, and a button.</p>
  <p className="paragraph"><ClassGloss/> Item gives its button the site’s shared classes that set its look. Menu leaves
    its own look to whatever draws it, so <code className="monospaced">PeriodMenu</code>, which the price and candle
    charts share, gives Menu its look with three of the site’s shared classes, <code
    className="monospaced">card</code>, <code className="monospaced">rounded-corners</code> and <code
    className="monospaced">lifted</code>, as the sample shows.</p>
  <Snippet label="TS" lines={[
    ...carve.unit(periodSource, 'const lengthsByPeriod'), lines.blank,
    ...carve.unit(periodSource, 'type Lengths'), lines.blank,
    ...carve.unit(periodSource, 'const perPeriod'), lines.blank,
    ...carve.unit(periodSource, 'const bucketMilliseconds'), lines.blank,
    ...carve.unit(periodSource, 'type Opened'), lines.blank,
    ...carve.unit(periodSource, 'const lastOf'), lines.blank,
    ...carve.unit(periodMenuSource, 'const spoken'), lines.blank,
    ...carve.between(periodMenuSource, '  const {periodOf, choosePeriod}', '  const hydrated = useHydrated();')
  ]}/>
  <Snippet label="HTML" lines={[
    ...carve.between(periodMenuSource, '<button', '</Menu>')
  ]}/>
</section>;
