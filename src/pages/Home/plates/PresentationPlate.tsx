import {FC} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import {edgeLook} from './edgeLook';
import {Plate} from './Plate';
import {Lettered} from './Lettered';
import {thePage} from './thePage';

export const PresentationPlate: FC<PropsWithClassName> = ({className}) =>
  <Plate className={className}>
    <rect className={classes.of(edgeLook, 'drawn-line drawn')} {...edgeBox}/>
    {thePage.regions.map(({name, tint, footprint}) =>
      <rect key={name} className={classes.of('drawn-line drawn', tint)} x={footprint.u} y={footprint.v} width={footprint.across}
        height={footprint.down}/>)}
    {thePage.regions.map(({name, namedFlatAt}) =>
      <Lettered key={name} className="ink-filled" x={namedFlatAt.u} y={namedFlatAt.v} fontSize={thePage.letterSize}
        textLength={thePage.widthOf(name, thePage.letterSize)} textAnchor="middle">{name}</Lettered>)}
  </Plate>;
