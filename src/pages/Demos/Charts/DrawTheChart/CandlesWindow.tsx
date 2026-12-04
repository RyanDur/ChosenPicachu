import {FC} from 'react';
import {Candlesticks, ShapedCandles} from '../Candles';
import {CandlesDrawing, handDrawnCandles} from './hand-drawn-candles';
import '../../LittleWindow.css';
import './ChartWindow.css';

type Props = Pick<CandlesDrawing, 'candles' | 'bodies' | 'volumes' | 'highest' | 'lowest'>;

export const CandlesWindow: FC<Props> = ({candles, bodies, volumes, highest, lowest}) =>
  <figure className="little-window chart-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing
      · {handDrawnCandles.width} across, {handDrawnCandles.height} down, and the volume under it</figcaption>
    <section className="little-view">
      <p className="caption monospaced">highest: {highest}</p>
      <ShapedCandles.Provider value={{
        candles,
        bodies,
        volumes,
        drawingWidth: handDrawnCandles.width,
        candlesHeight: handDrawnCandles.height,
        volumeHeight: handDrawnCandles.volumeHeight
      }}>
        <Candlesticks/>
      </ShapedCandles.Provider>
      <p className="caption monospaced">lowest: {lowest}. Under the candles: how much changed hands in each
        bucket.</p>
    </section>
  </figure>;
