import {FC} from 'react';
import {Diagram} from '../../tutorial/drawing';

export const KnownHeightDiagram: FC = () =>
  <Diagram lead="The known height" height={150}
    says="Every panel opens to the same ten lines, so a short fold leaves room under its text and a tall one scrolls inside its panel.">
    <text className="drawn-caption" x={160} y={18} textAnchor="middle">height: 10lh</text>
    <rect className="drawn-clip" x={40} y={30} width={100} height={96}/>
    <rect className="drawn-native" x={50} y={40} width={80} height={24}/>
    <text className="drawn-caption" x={90} y={146} textAnchor="middle">short text, room below</text>
    <rect className="drawn-clip" x={180} y={30} width={100} height={96}/>
    <rect className="drawn-native" x={190} y={40} width={80} height={86}/>
    <rect className="drawn-unseen" x={190} y={126} width={80} height={10}/>
    <text className="drawn-caption" x={230} y={146} textAnchor="middle">tall text, scrolls</text>
  </Diagram>;
