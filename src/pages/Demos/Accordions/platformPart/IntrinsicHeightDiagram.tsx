import {FC} from 'react';
import {Diagram, LabeledBox} from '../../tutorial/drawing';

export const IntrinsicHeightDiagram: FC = () =>
  <Diagram lead="Sized to the text" height={146}
    says="Closed, the part a details hides has no height, and open, it takes exactly its text’s height.">
    <LabeledBox className="drawn-piece" x={20} y={20} width={120} height={26} name="summary"/>
    <line className="drawn drawn-line dashed-drawn" x1={20} y1={50} x2={140} y2={50}/>
    <text className="drawn-caption" x={80} y={120} textAnchor="middle">closed</text>
    <text className="drawn-caption" x={80} y={138} textAnchor="middle">rows: 0fr</text>
    <LabeledBox className="drawn-piece" x={180} y={20} width={120} height={26} name="summary"/>
    <LabeledBox className="drawn-native" x={180} y={50} width={120} height={50} name="::details-content"/>
    <text className="drawn-caption" x={240} y={120} textAnchor="middle">open</text>
    <text className="drawn-caption" x={240} y={138} textAnchor="middle">rows: 1fr</text>
  </Diagram>;
