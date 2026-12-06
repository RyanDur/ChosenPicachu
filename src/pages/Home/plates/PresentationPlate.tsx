import {FC} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import {edgeLook} from './edgeLook';
import {plateLook} from './plateLook';
import {plateFrame} from './plateFrame';
import {thePage} from './thePage';

export const PresentationPlate: FC<PropsWithClassName> = ({className}) =>
  <svg className={classes.of(plateLook, className)} {...plateFrame}>
    <rect className={classes.of(edgeLook, 'drawn-line drawn')} {...edgeBox}/>
    {thePage.regions.map(({name, tint, footprint}) =>
      <rect key={name} className={classes.of('drawn-line drawn', tint)} x={footprint.u} y={footprint.v} width={footprint.across}
        height={footprint.down}/>)}
    {thePage.regions.map(({name, namedFlatAt}) =>
      <text key={name} className="monospaced ink-filled" lengthAdjust="spacingAndGlyphs"
        x={namedFlatAt.u} y={namedFlatAt.v} fontSize={thePage.letterSize}
        textLength={thePage.widthOf(name, thePage.letterSize)} textAnchor="middle">{name}</text>)}
  </svg>;
