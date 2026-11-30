import {has} from '@ryandur/sand';
import {Explainer} from '@components/Explainer';
import {FC, PropsWithChildren, useId} from 'react';
import {classNames} from '@components';
import {liveTrades, marketReads} from '../../Market';
import {useMarketRead} from '../../Market/Trading';
import {pieShapes} from './pie-shapes';
import {PieWedges} from './PieWedges';
import {ShapedPie} from './ShapedPie';
import '../chart-card.css';
import './Pie.css';
import {sideOf} from '../sides';
import {chartKinds} from '../chart-kinds';
import {ChartHeading} from '../ChartHeading';

const sides = ['bought', 'sold'] as const;

export const Pie: FC<PropsWithChildren> = ({children}) => {
  const trades = useMarketRead(marketReads.liveTrades);
  const totals = pieShapes.sideTotals(trades);
  const cut = pieShapes.wedges(sides.map(side => ({side, weight: totals[side]})));
  const percents = pieShapes.wholePercents(cut);
  const headingId = `pie${useId()}`;
  return <section aria-labelledby={headingId} className="pie chart padded">
    <ChartHeading id={headingId}>{chartKinds.names.pie}</ChartHeading>
    <header className="chart-header">
      {children}
    </header>
    <figure className="chart-stage paper-veiled-before">
      <ShapedPie.Provider value={{cut}}><PieWedges/></ShapedPie.Provider>
      <ul className="legend caption">
        {cut.map((wedge, seat) =>
          <li key={wedge.side} className={classNames(sideOf[wedge.side], 'side-ink', wedge.side)}>
            <data value={wedge.share}>{`${percents[seat]}% ${wedge.side}`}</data>
          </li>)}
      </ul>
      <figcaption className="chart-caption caption">
        {has(cut)
          ? `volume by side · up to the last ${liveTrades.cap.toLocaleString('en-US')} trades`
          : 'waiting for the first trade'}
      </figcaption>
    </figure>
    <Explainer>
      Up to the last {liveTrades.cap.toLocaleString('en-US')} trades, as one circle, split by who came and took each
      trade. The green wedge is the size buyers took from waiting sellers. The orange wedge is the size sellers took
      from waiting buyers. The fetched past doesn’t say who took each trade, so the pie starts empty and counts only the
      trades that arrive while the page is open.
    </Explainer>
  </section>;
};
