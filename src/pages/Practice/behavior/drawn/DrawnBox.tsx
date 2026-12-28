import {FC} from 'react';
import {Box} from './edges';

const inset = 9;

export const DrawnBox: FC<{box: Box}> = ({box: {label, x, y, width, height}}) => <>
  <rect className="drawn-line hollow drawn" x={x} y={y} width={width} height={height}/>
  <text className="drawn-caption" x={x + inset} y={y + inset} dominantBaseline="hanging">{label}</text>
</>;
