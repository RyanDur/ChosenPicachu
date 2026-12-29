import {FC} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import {plateFrame} from './plateFrame';
import {drawnPage} from './drawnPage';
import './Plate.css';

export const PresentationPlate: FC<PropsWithClassName> = ({className}) =>
  <svg className={classes.of('page-plate', className)} {...plateFrame}>
    <rect className="paper-filled drawn-line drawn" {...edgeBox}/>
    {drawnPage.regions.map(({name, tint, footprint}) =>
      <rect key={name} className={classes.of('drawn-line drawn', tint)} x={footprint.u} y={footprint.v} width={footprint.across}
        height={footprint.down}/>)}
    {drawnPage.regions.map(({name, namedFlatAt}) =>
      <text key={name} className="monospaced ink-filled" lengthAdjust="spacingAndGlyphs"
        x={namedFlatAt.u} y={namedFlatAt.v} fontSize={drawnPage.letterSize}
        textLength={drawnPage.widthOf(name, drawnPage.letterSize)} textAnchor="middle">{name}</text>)}
  </svg>;
