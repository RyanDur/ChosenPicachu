import {FC, Fragment} from 'react';
import {Bar} from '../../Bar';
import {useShapedPressure} from '../useShapedPressure';
import {pressureShapes} from '../pressureShapes';
import './PressureBars.css';

export const PressureBars: FC = () => {
  const {pressures, bars, drawingWidth, drawingHeight} = useShapedPressure();
  return <svg className="pressures" aria-hidden="true" viewBox={`0 0 ${drawingWidth} ${drawingHeight}`}
    preserveAspectRatio="none">
    <line className="midline drawn" x1={0} y1={drawingHeight / 2} x2={drawingWidth} y2={drawingHeight / 2}/>
    {pressures.map((pressure, at) => <Fragment key={pressure.openedAt}>
      <Bar className="buy-side" {...pressureShapes.boughtPlace(bars[at])}/>
      <Bar className="sell-side" {...pressureShapes.soldPlace(bars[at])}/>
    </Fragment>)}
  </svg>;
};
