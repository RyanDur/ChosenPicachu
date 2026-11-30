import {FC, Fragment, useContext} from 'react';
import {Bar} from '../Bar';
import {ShapedPressure} from './ShapedPressure';
import './PressureBars.css';

export const PressureBars: FC = () => {
  const {pressures, bars, drawingWidth, drawingHeight} = useContext(ShapedPressure);
  return (
    <svg className="pressures" aria-hidden="true" viewBox={`0 0 ${drawingWidth} ${drawingHeight}`}
      preserveAspectRatio="none">
      <line className="midline drawn" x1={0} y1={drawingHeight / 2} x2={drawingWidth} y2={drawingHeight / 2}/>
      {pressures.map((pressure, at) => <Fragment key={pressure.openedAt}>
        <Bar className="buy-side"
          x={bars[at].x} foot={bars[at].boughtTop + bars[at].boughtHeight} width={bars[at].width}
          height={bars[at].boughtHeight}/>
        <Bar className="sell-side"
          x={bars[at].x} foot={bars[at].soldTop + bars[at].soldHeight} width={bars[at].width}
          height={bars[at].soldHeight}/>
      </Fragment>)}
    </svg>
  );
};
