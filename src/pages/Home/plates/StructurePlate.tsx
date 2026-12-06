import {FC} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import {edgeLook} from './edgeLook';
import {Plate} from './Plate';
import {MarkupLines} from './MarkupLines';

export const StructurePlate: FC<PropsWithClassName> = ({className}) =>
  <Plate className={className}>
    <rect className={classes.of(edgeLook, 'slab-line drawn')} {...edgeBox}/>
    <MarkupLines/>
  </Plate>;
