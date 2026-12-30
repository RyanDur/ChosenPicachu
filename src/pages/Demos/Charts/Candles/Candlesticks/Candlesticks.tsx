import {FC} from 'react';
import {classes} from '@components';
import {Bar} from '../../Bar';
import {shapes} from '../../shapes';
import {sideLook} from '../../sideLook';
import {useShapedCandles} from './useShapedCandles';
import '../../Shape.css';
import './Candlesticks.css';

export const Candlesticks: FC = () => {
  const {candles, bodies, volumes, drawingWidth, candlesHeight, volumeHeight} = useShapedCandles();
  return <>
    <svg className="candlesticks" aria-hidden="true" viewBox={`0 0 ${drawingWidth} ${candlesHeight}`}
      preserveAspectRatio="none">
      {candles.map((candle, at) => <g key={candle.openedAt} className={classes.of('candle', sideLook[bodies[at].direction])}>
        <Bar x={bodies[at].x} foot={bodies[at].bodyTop + bodies[at].bodyHeight} width={bodies[at].width}
          height={bodies[at].bodyHeight}>
          <line className="wick shape drawn" y1={-1} y2={0} style={shapes.placed({
            x: bodies[at].center,
            foot: bodies[at].wickBottom,
            width: 1,
            height: bodies[at].wickBottom - bodies[at].wickTop
          })}/>
        </Bar>
      </g>)}
    </svg>
    <svg className="volumes volume-side" aria-hidden="true" viewBox={`0 0 ${drawingWidth} ${volumeHeight}`}
      preserveAspectRatio="none">
      {candles.map((candle, at) =>
        <Bar key={candle.openedAt}
          x={volumes[at].x} foot={volumes[at].top + volumes[at].height} width={volumes[at].width}
          height={volumes[at].height}/>)}
    </svg>
  </>;
};
