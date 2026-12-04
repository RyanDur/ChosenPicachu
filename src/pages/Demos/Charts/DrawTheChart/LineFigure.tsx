import {FC} from 'react';
import {classNames} from '@components';
import {handDrawn} from './hand-drawn';
import {useChartDrawings} from './useChartDrawings';
import '../../LittleWindow.css';
import './ChartFigure.css';

export const LineFigure: FC = () => {
  const {first, newest, points, highest, lowest, side} = useChartDrawings().line;
  return <figure className="little-window chart-figure card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing
      · {handDrawn.width} across, {handDrawn.height} down</figcaption>
    <section className="little-view">
      <p className="caption monospaced">highest close: {highest}</p>
      <svg className={classNames('hand-drawn-line', 'side-ink', side)}
        viewBox={`0 0 ${handDrawn.width} ${handDrawn.height}`} preserveAspectRatio="none" aria-hidden="true">
        <line className="drawn drawn-line dashed-drawn" x1={0} x2={handDrawn.width} y1={first.y} y2={first.y}/>
        <polyline className="trend current-stroke" fill="none" points={handDrawn.pointsText(points)}/>
        <line className="newest-close current-stroke" strokeLinecap="round" vectorEffect="non-scaling-stroke"
          style={{translate: `${newest.x}px ${newest.y}px`}}/>
      </svg>
      <p className="caption monospaced">lowest close: {lowest}. The dashed line is the first close, and the dot is
        the newest.</p>
    </section>
  </figure>;
};
