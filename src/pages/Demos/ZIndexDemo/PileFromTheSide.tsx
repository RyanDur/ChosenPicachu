import {FC} from 'react';
import {Diagram} from '../Recipe/Drawing';
import {SeenFromTheSide} from './SeenFromTheSide';

export const PileFromTheSide: FC = () =>
  <Diagram lead="The pile from the side" height={190}
    says="With no z-index, the browser paints the cards in the order the code lists them, so the last one listed lands on top.">
    <SeenFromTheSide under="later in the code, nearer the reader" cards={[
      {className: 'drawn-piece', says: 'Third, painted last'},
      {className: 'drawn-piece', says: 'Second'},
      {className: 'drawn-piece', says: 'First, painted first'}
    ]}/>
  </Diagram>;
