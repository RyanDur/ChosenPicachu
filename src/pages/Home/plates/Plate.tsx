import {FC, PropsWithChildren} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import './Plate.css';

export const Plate: FC<PropsWithChildren<PropsWithClassName>> = ({className, children}) =>
  <svg className={classes.of('page-plate', className)}
    viewBox={`${edgeBox.x} ${edgeBox.y} ${edgeBox.width} ${edgeBox.height}`} width={edgeBox.width}
    height={edgeBox.height} aria-hidden="true">
    {children}
  </svg>;
