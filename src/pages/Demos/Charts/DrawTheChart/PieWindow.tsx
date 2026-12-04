import {FC} from 'react';
import {pieMeasures, PieWedges, ShapedPie} from '../Pie';
import {PieDrawing} from './hand-drawn-pie';
import '../../LittleWindow.css';
import './ChartWindow.css';

type Props = Pick<PieDrawing, 'cut' | 'totals' | 'percents'>;

export const PieWindow: FC<Props> = ({cut, totals, percents: [boughtPercent, soldPercent]}) =>
  <figure className="little-window chart-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing
      · {pieMeasures.size} across</figcaption>
    <section className="little-view">
      <p className="caption monospaced">{`${boughtPercent}% bought, ${totals.bought} bitcoin`}</p>
      <ShapedPie.Provider value={{cut}}><PieWedges/></ShapedPie.Provider>
      <p className="caption monospaced">{`${soldPercent}% sold, ${totals.sold} bitcoin`}</p>
    </section>
  </figure>;
