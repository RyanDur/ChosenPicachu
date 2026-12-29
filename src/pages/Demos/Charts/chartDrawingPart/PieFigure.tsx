import {FC} from 'react';
import {pieMeasures, ShapedPie} from '../Pie';
import {PieWedges} from '../Pie/PieWedges';
import {useChartDrawings} from './useChartDrawings';
import '../../LittleWindow.css';
import './ChartFigure.css';

export const PieFigure: FC = () => {
  const {cut, totals, percents: [boughtPercent, soldPercent]} = useChartDrawings().pie;
  return <figure className="little-window chart-figure outlined-card">
    <figcaption className="little-bar captioned-bar">The drawing
      · {pieMeasures.size} across</figcaption>
    <section className="little-view">
      <p className="caption monospaced">{`${boughtPercent}% bought, ${totals.bought} bitcoin`}</p>
      <ShapedPie.Provider value={{cut}}><PieWedges/></ShapedPie.Provider>
      <p className="caption monospaced">{`${soldPercent}% sold, ${totals.sold} bitcoin`}</p>
    </section>
  </figure>;
};
