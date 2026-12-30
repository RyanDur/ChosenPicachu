import {FC} from 'react';
import {Chevron, Diagram} from '../../tutorial/drawing';

export const ChevronDiagram: FC = () =>
  <Diagram lead="Two borders, turned" height={100}
    says="An empty box with only its top and right borders points right at 45 degrees and down at 135.">
    <Chevron x={90} y={44} turn={45}/>
    <text className="drawn-caption" x={90} y={88} textAnchor="middle">closed, 45°</text>
    <Chevron x={230} y={40} turn={135}/>
    <text className="drawn-caption" x={230} y={88} textAnchor="middle">open, 135°</text>
  </Diagram>;
