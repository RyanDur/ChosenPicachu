import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import './StandIn.css';

export const StandIn: FC<ComponentProps<'img'> & {alt: string}> = ({alt, className, ...img}) =>
  <img {...img} alt={alt} className={classes.of('stand-in', className)}/>;
