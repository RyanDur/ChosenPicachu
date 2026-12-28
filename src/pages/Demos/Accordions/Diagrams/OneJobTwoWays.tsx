import {FC} from 'react';
import {Arrow, Box, Diagram, Part} from '../../Recipe/Drawing';
import {useControls} from '../../Controls';
import {foldInput} from '../fold-input';

export const OneJobTwoWays: FC = () => {
  const input = foldInput.of(useControls().foldType);
  return <Diagram lead="One job, two ways" height={150}
    says={`Details holds its summary and its content, where the trick needs a ${input}, a label that presses it through for, and the text, in that order.`}>
    <text className="drawn-caption" x={80} y={14} textAnchor="middle">natively</text>
    <Box x={10} y={22} width={140} height={116} kind="native"/>
    <text className="drawn-caption" x={80} y={38} textAnchor="middle">details</text>
    <Part x={22} y={46} width={116} height={26} kind="piece" name="summary"/>
    <Part x={22} y={80} width={116} height={46} kind="piece" name="content"/>
    <text className="drawn-caption" x={240} y={14} textAnchor="middle">by trick</text>
    <Box x={170} y={22} width={140} height={116} kind="clip"/>
    <text className="drawn-caption" x={240} y={38} textAnchor="middle">li</text>
    <Part x={182} y={46} width={40} height={26} kind="piece" name="input"/>
    <Part x={242} y={46} width={56} height={26} kind="piece" name="label"/>
    <Part x={182} y={80} width={116} height={46} kind="piece" name="p"/>
    <Arrow through={[{x: 242, y: 59}, {x: 224, y: 59}]}/>
  </Diagram>;
};
