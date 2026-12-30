import {FC} from 'react';
import {classes} from '@components';
import {handDrawnLine, useChartDrawings} from '../drawings';
import '../../../LittleWindow.css';
import '../ChartFigure.css';
import './LineFigure.css';

export const LineFigure: FC = () => {
  const {first, newest, points, highest, lowest, side} = useChartDrawings().line;
  return <figure className="little-window chart-figure outlined-card">
    <figcaption className="little-bar captioned-bar">The drawing
      · {handDrawnLine.width} across, {handDrawnLine.height} down</figcaption>
    <section className="little-view">
      <p className="caption monospaced">highest close: {highest}</p>
      <svg className={classes.of('hand-drawn-line', 'side-ink', side)}
        viewBox={`0 0 ${handDrawnLine.width} ${handDrawnLine.height}`} preserveAspectRatio="none" aria-hidden="true">
        <line className="drawn drawn-line dashed-drawn" x1={0} x2={handDrawnLine.width} y1={first.y} y2={first.y}/>
        <polyline className="trend current-stroke" fill="none" points={handDrawnLine.pointsText(points)}/>
        <line className="newest-close current-stroke" strokeLinecap="round" vectorEffect="non-scaling-stroke"
          style={{translate: `${newest.x}px ${newest.y}px`}}/>
      </svg>
      <p className="caption monospaced">lowest close: {lowest}. The dashed line is the first close, and the dot is
        the newest.</p>
    </section>
  </figure>;
};
