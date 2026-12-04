import {FC} from 'react';
import {PressureBars, ShapedPressure} from '../Pressure';
import {handDrawnPressure, PressureDrawing} from './hand-drawn-pressure';
import '../../LittleWindow.css';
import './ChartWindow.css';

type Props = Pick<PressureDrawing, 'pressures' | 'bars' | 'peak'>;

export const PressureWindow: FC<Props> = ({pressures, bars, peak}) =>
  <figure className="little-window chart-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing
      · {handDrawnPressure.width} across, {handDrawnPressure.height} down</figcaption>
    <section className="little-view">
      <p className="caption monospaced">above the line: bought. The tallest side is {peak} bitcoin.</p>
      <ShapedPressure.Provider value={{
        pressures,
        bars,
        drawingWidth: handDrawnPressure.width,
        drawingHeight: handDrawnPressure.height
      }}>
        <PressureBars/>
      </ShapedPressure.Provider>
      <p className="caption monospaced">below the line: sold.</p>
    </section>
  </figure>;
