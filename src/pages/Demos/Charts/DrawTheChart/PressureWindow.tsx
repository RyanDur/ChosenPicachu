import {FC} from 'react';
import {PressureBars, ShapedPressure} from '../Pressure';
import {handDrawnPressure} from './hand-drawn-pressure';
import {useChartDrawings} from './useChartDrawings';
import '../../LittleWindow.css';
import './ChartWindow.css';

export const PressureWindow: FC = () => {
  const {pressures, bars, peak} = useChartDrawings().pressure;
  return <figure className="little-window chart-window card hairline-outline rounded-corners">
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
};
