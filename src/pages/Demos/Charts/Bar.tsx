import {FC, PropsWithChildren} from 'react';
import {PropsWithClassName} from '@components';
import {shapes} from './shapes';
import {barDepth} from './bar-depth';
import './shape.css';

type Props = PropsWithClassName<{
  x: number;
  foot: number;
  width: number;
  height: number;
}>;

export const Bar: FC<PropsWithChildren<Props>> = ({x, foot, width, height, className, children}) =>
  <g className={className}>
    <rect className="shape side-wall" y={-1} width={1} height={1}
      style={shapes.placed({x: x + barDepth.across, foot: foot + barDepth.down, width, height})}/>
    {children}
    <rect className="shape side-face" y={-1} width={1} height={1}
      style={shapes.placed({x, foot, width, height})}/>
  </g>;
