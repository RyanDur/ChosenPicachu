import {FC} from 'react';
import {Arrow, Diagram} from '../../tutorial/drawing';

export const FocusRingDiagram: FC = () =>
  <Diagram lead="Focus on the box, drawn on the bar" height={110}
    says="The box off screen holds the keyboard’s focus, and a sibling rule lights the bar the reader sees.">
    <rect className="drawn-piece" x={110} y={20} width={200} height={70}/>
    <text className="drawn-caption" x={210} y={36} textAnchor="middle">the viewport</text>
    <rect className="drawn-ring" x={125} y={48} width={170} height={26}/>
    <text className="drawn-caption" x={210} y={65} textAnchor="middle">label, lit and ringed</text>
    <rect className="drawn-unseen-ring" x={14} y={48} width={40} height={26}/>
    <text className="drawn-caption" x={34} y={65} textAnchor="middle">focus</text>
    <Arrow through={[{x: 54, y: 61}, {x: 123, y: 61}]}/>
    <text className="drawn-caption" x={88} y={104} textAnchor="middle">:focus-visible ~</text>
  </Diagram>;
