import {FC, PropsWithChildren} from 'react';
import {periodDisplay} from '../period';
import {useDesk} from '../desk';
import {usePageTime} from '@page/pageTime';
import {useChartAxes} from './useChartAxes';
import './Axes.css';

const placed = (
  times: readonly number[],
  ticks: readonly number[],
  headroomMilliseconds: number
): readonly {at: number; along: number}[] => {
  const from = times[0];
  const shownMilliseconds = times[times.length - 1] - from + headroomMilliseconds;
  return ticks.map(at => ({at, along: shownMilliseconds === 0 ? 50 : ((at - from) / shownMilliseconds) * 100}));
};

export const Axes: FC<PropsWithChildren> = ({children}) => {
  const {kind, extent, headroomMilliseconds, scaleText} = useChartAxes();
  const {timeZone} = usePageTime();
  const period = useDesk().periodOf(kind);
  const ticksOf = periodDisplay.ticks[period];
  const timeText = periodDisplay.timeText[period];
  return <>
    <p className="y-labels caption">{extent.labeled(({high, low}) => <>
      <data value={high}>{scaleText(high)}</data>
      <data value={(high + low) / 2}>{scaleText((high + low) / 2)}</data>
      <data value={low}>{scaleText(low)}</data>
    </>)}</p>
    {children}
    <p className="x-labels caption">{extent.labeled(({times}) =>
      placed(times, ticksOf(times, timeZone), headroomMilliseconds).map(tick =>
        <time key={tick.at}
          className="tick"
          dateTime={new Date(tick.at).toISOString()}
          style={{'--along': `${tick.along}%`}}>{timeText(tick.at, timeZone)}</time>
      ))}</p>
  </>;
};
