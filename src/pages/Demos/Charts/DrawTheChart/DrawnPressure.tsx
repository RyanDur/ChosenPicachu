import {FC} from 'react';
import {PressureBars, ShapedPressure} from '../Pressure';
import {handDrawnPressure} from './hand-drawn-pressure';
import {useBuckets} from './useBuckets';

const TheDrawing: FC = () => {
  const {pressures, bars} = useBuckets().pressure;
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing
      · {handDrawnPressure.width} across, {handDrawnPressure.height} down</figcaption>
    <section className="little-view">
      <ShapedPressure.Provider value={{
        pressures,
        bars,
        drawingWidth: handDrawnPressure.width,
        drawingHeight: handDrawnPressure.height
      }}>
        <PressureBars/>
      </ShapedPressure.Provider>
    </section>
  </figure>;
};

export const DrawnPressure: FC = () =>
  <section className="drawn-by-hand">
    <TheDrawing/>
  </section>;
