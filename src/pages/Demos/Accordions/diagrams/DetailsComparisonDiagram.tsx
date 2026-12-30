import {FC} from 'react';
import {Arrow, Diagram, LabeledBox} from '../../tutorial/drawing';
import {useControls} from '../../readerSettings/useControls';
import {foldInput} from '../exhibitFolds';

export const DetailsComparisonDiagram: FC = () => {
  const input = foldInput.of(useControls().foldType);
  return <Diagram lead="One job, two ways" height={150}
    says={`Details holds its summary and its content, where the trick needs a ${input}, a label that presses it through for, and the text, in that order.`}>
    <text className="drawn-caption" x={80} y={14} textAnchor="middle">natively</text>
    <rect className="drawn-native" x={10} y={22} width={140} height={116}/>
    <text className="drawn-caption" x={80} y={38} textAnchor="middle">details</text>
    <LabeledBox className="drawn-piece" x={22} y={46} width={116} height={26} name="summary"/>
    <LabeledBox className="drawn-piece" x={22} y={80} width={116} height={46} name="content"/>
    <text className="drawn-caption" x={240} y={14} textAnchor="middle">by trick</text>
    <rect className="drawn-clip" x={170} y={22} width={140} height={116}/>
    <text className="drawn-caption" x={240} y={38} textAnchor="middle">li</text>
    <LabeledBox className="drawn-piece" x={182} y={46} width={40} height={26} name="input"/>
    <LabeledBox className="drawn-piece" x={242} y={46} width={56} height={26} name="label"/>
    <LabeledBox className="drawn-piece" x={182} y={80} width={116} height={46} name="p"/>
    <Arrow through={[{x: 242, y: 59}, {x: 224, y: 59}]}/>
  </Diagram>;
};
