import {FC} from 'react';
import {Diagram} from '../../tutorial/drawing';
import {PileSideView} from './PileSideView';

export const PaintOrderDiagram: FC = () =>
  <Diagram lead="The pile from the side" height={190}
    says="With no z-index, the browser paints the cards in the order the code lists them, so the last one listed lands on top.">
    <PileSideView under="later in the code, nearer the reader" cards={[
      {className: 'drawn-piece', says: 'Third, painted last'},
      {className: 'drawn-piece', says: 'Second'},
      {className: 'drawn-piece', says: 'First, painted first'}
    ]}/>
  </Diagram>;
