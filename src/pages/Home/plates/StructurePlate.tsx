import {FC} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import {plateFrame} from './plateFrame';
import {MarkupLines} from './MarkupLines';
import './Plate.css';

export const StructurePlate: FC<PropsWithClassName> = ({className}) =>
  <svg className={classes.of('page-plate', className)} {...plateFrame}>
    <rect className="paper-filled slab-line drawn" {...edgeBox}/>
    <MarkupLines/>
  </svg>;
