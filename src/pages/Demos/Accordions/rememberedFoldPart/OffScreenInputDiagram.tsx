import {FC} from 'react';
import {Arrow, Diagram, LabeledBox} from '../../tutorial/drawing';

export const OffScreenInputDiagram: FC = () =>
  <Diagram lead="Off screen, not gone" height={120}
    says="The box sits past the left edge, so it takes no room and draws nothing, yet Tab still stops on it.">
    <rect className="drawn-piece" x={110} y={20} width={200} height={70}/>
    <text className="drawn-caption" x={210} y={36} textAnchor="middle">the viewport</text>
    <LabeledBox className="drawn-native" x={125} y={48} width={170} height={26} name="label, the bar"/>
    <LabeledBox className="drawn-unseen" x={14} y={48} width={40} height={26} name="input"/>
    <text className="drawn-caption" x={34} y={40} textAnchor="middle">Tab</text>
    <Arrow through={[{x: 310, y: 104}, {x: 54, y: 104}]}/>
    <text className="drawn-caption" x={182} y={116} textAnchor="middle">right: 1000vw</text>
  </Diagram>;
