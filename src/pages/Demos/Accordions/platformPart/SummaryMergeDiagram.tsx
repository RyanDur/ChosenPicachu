import {FC} from 'react';
import {Arrow, Diagram, LabeledBox} from '../../tutorial/drawing';

export const SummaryMergeDiagram: FC = () =>
  <Diagram lead="Three pieces become two" height={130}
    says="Summary is the bar and the control at once, so the box and its label fold into it, and the text becomes the details’ content.">
    <LabeledBox className="drawn-unseen" x={10} y={20} width={50} height={26} name="input"/>
    <LabeledBox className="drawn-piece" x={66} y={20} width={64} height={26} name="label"/>
    <LabeledBox className="drawn-piece" x={10} y={54} width={120} height={46} name="p"/>
    <Arrow through={[{x: 140, y: 60}, {x: 176, y: 60}]}/>
    <rect className="drawn-native" x={186} y={10} width={124} height={100}/>
    <LabeledBox className="drawn-piece" x={196} y={20} width={104} height={26} name="summary"/>
    <LabeledBox className="drawn-piece" x={196} y={54} width={104} height={46} name="content"/>
    <text className="drawn-caption" x={248} y={124} textAnchor="middle">details</text>
  </Diagram>;
