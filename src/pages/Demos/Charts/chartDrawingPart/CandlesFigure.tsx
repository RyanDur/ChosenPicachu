import {FC} from 'react';
import {ShapedCandlesContext} from '../Candles';
import {Candlesticks} from '../Candles/Candlesticks';
import {handDrawnCandles} from './handDrawnCandles';
import {useChartDrawings} from './useChartDrawings';
import '../../LittleWindow.css';
import './ChartFigure.css';

export const CandlesFigure: FC = () => {
  const {candles, bodies, volumes, highest, lowest} = useChartDrawings().candles;
  return <figure className="little-window chart-figure outlined-card">
    <figcaption className="little-bar captioned-bar">The drawing
      · {handDrawnCandles.width} across, {handDrawnCandles.height} down, and the volume under it</figcaption>
    <section className="little-view">
      <p className="caption monospaced">highest: {highest}</p>
      <ShapedCandlesContext.Provider value={{
        candles,
        bodies,
        volumes,
        drawingWidth: handDrawnCandles.width,
        candlesHeight: handDrawnCandles.height,
        volumeHeight: handDrawnCandles.volumeHeight
      }}>
        <Candlesticks/>
      </ShapedCandlesContext.Provider>
      <p className="caption monospaced">lowest: {lowest}. Under the candles: how much changed hands in each
        bucket.</p>
    </section>
  </figure>;
};
