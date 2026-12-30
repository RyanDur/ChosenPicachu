import {FC} from 'react';
import {Diagram} from '../../tutorial/drawing';

export const MaxHeightDiagram: FC = () =>
  <Diagram lead="One guess, two folds" height={170}
    says="Both folds stop at their own text, but the motion crosses the whole guess, so the short fold is open almost at once and shuts only after a wait.">
    <text className="drawn-caption" x={160} y={18} textAnchor="middle">max-height: the guess</text>
    <rect className="drawn-unseen" x={40} y={30} width={100} height={110}/>
    <rect className="drawn-clip" x={40} y={30} width={100} height={30}/>
    <rect className="drawn-native" x={50} y={36} width={80} height={18}/>
    <text className="drawn-caption" x={86} y={160} textAnchor="middle">short: guess mostly empty</text>
    <rect className="drawn-unseen" x={180} y={30} width={100} height={110}/>
    <rect className="drawn-clip" x={180} y={30} width={100} height={80}/>
    <rect className="drawn-native" x={190} y={36} width={80} height={68}/>
    <text className="drawn-caption" x={234} y={160} textAnchor="middle">tall: less of it empty</text>
  </Diagram>;
