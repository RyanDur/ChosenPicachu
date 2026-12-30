import {has} from '@ryandur/sand';
import {Explainer} from '@pages/Demos/Explainer';
import {FC, PropsWithChildren, useId} from 'react';
import {classes} from '@components';
import {liveTrades, marketReads} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {pieShapes} from './pieShapes';
import {PieWedges} from './PieWedges';
import {ShapedPieContext} from './shapedPieContext';
import '../ChartCard.css';
import './Pie.css';
import {sideLook} from '../sideLook';
import {chartKinds} from '../chartKinds';
import {ChartHeading} from '../ChartHeading';

export const Pie: FC<PropsWithChildren> = ({children}) => {
  const trades = useMarketRead(marketReads.liveTrades);
  const totals = pieShapes.sideTotals(trades);
  const cut = pieShapes.sideWedges(totals);
  const percents = pieShapes.wholePercents(cut);
  const headingId = `pie${useId()}`;
  return <section aria-labelledby={headingId} className="pie chart padded">
    <ChartHeading id={headingId}>{chartKinds.names.pie}</ChartHeading>
    <header className="chart-header">
      {children}
    </header>
    <figure className="chart-stage paper-veiled-before">
      <ShapedPieContext.Provider value={{cut}}><PieWedges/></ShapedPieContext.Provider>
      <ul className="legend caption">
        {cut.map((wedge, seat) =>
          <li key={wedge.side} className={classes.of(sideLook[wedge.side], 'side-ink')}>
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
