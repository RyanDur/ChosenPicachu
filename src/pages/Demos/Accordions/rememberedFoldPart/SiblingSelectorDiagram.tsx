import {FC} from 'react';
import {Arrow, Diagram, LabeledBox} from '../../tutorial/drawing';

export const SiblingSelectorDiagram: FC = () =>
  <Diagram lead="The rule matches the box" height={110}
    says="The rule matches an unchecked box, then reaches forward to the text after it and collapses it. Nothing before the box can be reached.">
    <text className="drawn-caption" x={160} y={18} textAnchor="middle">.info-toggle:not(:checked) ~ .info</text>
    <LabeledBox className="drawn-unseen" x={16} y={34} width={70} height={26} name="input"/>
    <LabeledBox className="drawn-piece" x={125} y={34} width={70} height={26} name="label"/>
    <LabeledBox className="drawn-native" x={234} y={34} width={70} height={26} name="p"/>
    <Arrow through={[{x: 51, y: 60}, {x: 51, y: 84}, {x: 269, y: 84}, {x: 269, y: 62}]}/>
    <text className="drawn-caption" x={160} y={102} textAnchor="middle">~ looks forward only</text>
  </Diagram>;
