import {FC} from 'react';
import {ShapedPressureContext} from '../Pressure';
import {PressureBars} from '../Pressure/PressureBars';
import {handDrawnPressure} from './handDrawnPressure';
import {useChartDrawings} from './useChartDrawings';
import '../../LittleWindow.css';
import './ChartFigure.css';

export const PressureFigure: FC = () => {
  const {pressures, bars, peak} = useChartDrawings().pressure;
  return <figure className="little-window chart-figure outlined-card">
    <figcaption className="little-bar captioned-bar">The drawing
      · {handDrawnPressure.width} across, {handDrawnPressure.height} down</figcaption>
    <section className="little-view">
      <p className="caption monospaced">above the line: bought. The tallest side is {peak} bitcoin.</p>
      <ShapedPressureContext.Provider value={{
        pressures,
        bars,
        drawingWidth: handDrawnPressure.width,
        drawingHeight: handDrawnPressure.height
      }}>
        <PressureBars/>
      </ShapedPressureContext.Provider>
      <p className="caption monospaced">below the line: sold.</p>
    </section>
  </figure>;
};
