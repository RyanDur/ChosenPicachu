import {FC, useContext} from 'react';
import {classes} from '@components';
import {sideOf} from '../../sides';
import {pieShapes} from '../pieShapes';
import {pieMeasures} from '../pieMeasures';
import {ShapedPieContext} from '../shapedPieContext';
import './PieWedges.css';

const {size, radius, depth, partingGap, halfDisc, dressings, lowering} = pieMeasures;

export const PieWedges: FC = () => {
  const {cut} = useContext(ShapedPieContext);
  return <svg className="tilted-pie" aria-hidden="true" viewBox={`0 0 ${size} ${size + depth}`}>
    {dressings.map(dressed => cut.map(wedge => {
      const {dx, dy} = pieShapes.explodedBy(wedge, partingGap);
      const {opening, closing} = pieShapes.sweepGates(wedge);
      return <g key={`${wedge.side}-${dressed}`} className={classes.of('wedge', sideOf[wedge.side])}
        style={{'--explode-x': `${dx}px`, '--explode-y': `${dy}px`}}>
        <g className={dressed === 'wall' ? 'side-wall' : 'side-face'}
          transform={`translate(${size / 2} ${size / 2 + lowering[dressed]})`}>
          <g className="spin" style={{'--turn': `${pieShapes.degrees(wedge.from)}deg`}}>
            <svg x={0} y={-radius} width={radius} height={2 * radius}
              viewBox={`0 ${-radius} ${radius} ${2 * radius}`}>
              <path className="half" d={halfDisc} style={{'--swing': `${opening}deg`}}/>
            </svg>
            <svg x={-radius} y={-radius} width={radius} height={2 * radius}
              viewBox={`${-radius} ${-radius} ${radius} ${2 * radius}`}>
              <path className="half" d={halfDisc} style={{'--swing': `${closing}deg`}}/>
            </svg>
          </g>
        </g>
      </g>;
    }))}
  </svg>;
};
