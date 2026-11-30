import {FC, PropsWithChildren} from 'react';
import {Maybe} from '@ryandur/sand';
import {format} from 'date-fns';
import {money} from '../../Market';
import {ChartKind} from '../../ReaderSettings';
import {periodDisplay} from '../period-display';
import {useDesk} from '../useDesk';
import {AxisExtent} from './axis-range';
import './Axes.css';

type Props = PropsWithChildren<{
  extent: Maybe<AxisExtent>;
  kind: ChartKind;
  headroomMilliseconds?: number;
  scaleText?: (value: number) => string;
}>;

const placed = (
  times: readonly number[],
  ticks: readonly number[],
  headroomMilliseconds: number
): readonly {at: number; along: number}[] => {
  const from = times[0];
  const shownMilliseconds = times[times.length - 1] - from + headroomMilliseconds;
  return ticks.map(at => ({at, along: shownMilliseconds === 0 ? 50 : ((at - from) / shownMilliseconds) * 100}));
};

export const Axes: FC<Props> = ({
  extent, kind, headroomMilliseconds = 0,
  scaleText = value => money.dollars.format(value), children
}) => {
  const period = useDesk().periodOf(kind);
  const ticksOf = periodDisplay.ticks[period];
  const timePattern = periodDisplay.timePattern[period];
  const placedTicks = extent.map(({times}) => placed(times, ticksOf(times), headroomMilliseconds));
  return <>
    <p className="y-labels caption">{extent.map(({high, low}) => <>
      <data value={high}>{scaleText(high)}</data>
      <data value={(high + low) / 2}>{scaleText((high + low) / 2)}</data>
      <data value={low}>{scaleText(low)}</data>
    </>).orNull()}</p>
    {children}
    <p className="x-labels caption">{placedTicks.map(ticks => ticks.map(tick =>
      <time key={tick.at}
        className="tick"
        dateTime={new Date(tick.at).toISOString()}
        style={{'--along': `${tick.along}%`}}>{format(tick.at, timePattern)}</time>
    )).orNull()}</p>
  </>;
};
