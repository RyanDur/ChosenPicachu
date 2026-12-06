import {FC} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import {edgeLook} from './edgeLook';
import {plateLook} from './plateLook';
import {plateFrame} from './plateFrame';
import {MarkupLines} from './MarkupLines';

export const StructurePlate: FC<PropsWithClassName> = ({className}) =>
  <svg className={classes.of(plateLook, className)} {...plateFrame}>
    <rect className={classes.of(edgeLook, 'slab-line drawn')} {...edgeBox}/>
    <MarkupLines/>
  </svg>;
