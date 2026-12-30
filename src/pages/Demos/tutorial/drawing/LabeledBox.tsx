import {FC} from 'react';
import {Rectangle} from './geometry';

type Props = Rectangle & {className: string; name: string};

export const LabeledBox: FC<Props> = ({name, x, y, width, height, className}) => <>
  <rect className={className} x={x} y={y} width={width} height={height}/>
  <text className="drawn-caption" x={x + width / 2} y={y + height / 2 + 4} textAnchor="middle">{name}</text>
</>;
