import {FC} from 'react';
import {Diagram} from '../../../tutorial/drawing';

export const StackingAnswerDiagram: FC = () =>
  <Diagram lead="Why card two is on top" height={180}
    says="The list is drawn inside card one, the context its 9999 counts in. The three cards are drawn side by side inside .cards, the context they are compared in.">
    <rect className="drawn-clip" x={10} y={10} width={300} height={150}/>
    <text className="drawn-caption" x={20} y={26} textAnchor="start">.cards</text>
    <rect className="drawn-clip" x={20} y={38} width={84} height={110}/>
    <text className="drawn-caption" x={62} y={54} textAnchor="middle">card one, 1</text>
    <rect className="drawn-piece" x={27} y={66} width={70} height={26}/>
    <text className="drawn-caption" x={62} y={83} textAnchor="middle">list, 9999</text>
    <rect className="drawn-topmost" x={110} y={38} width={84} height={110}/>
    <text className="drawn-caption" x={152} y={54} textAnchor="middle">card two, 2</text>
    <rect className="drawn-piece" x={200} y={38} width={104} height={110}/>
    <text className="drawn-caption" x={252} y={54} textAnchor="middle">card three, auto</text>
    <text className="drawn-caption" x={252} y={100} textAnchor="middle">later in the code</text>
    <text className="drawn-caption" x={160} y={176} textAnchor="middle">2 beats 1, and auto paints under both</text>
  </Diagram>;
