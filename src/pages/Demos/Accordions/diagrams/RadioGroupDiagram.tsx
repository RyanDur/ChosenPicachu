import {FC} from 'react';
import {Diagram} from '../../tutorial/drawing';

export const RadioGroupDiagram: FC = () =>
  <Diagram lead="One name, one choice" height={150}
    says="Radios that share a name make one group, so choosing one fold unchooses the last, and Close is the choice that shows nothing.">
    {['Close', 'first fold', 'second fold', 'third fold'].map((fold, at) =>
      <g key={fold}>
        <circle className="drawn-piece" cx={40} cy={26 + at * 30} r={9}/>
        {at === 1 && <circle className="drawn-filled" cx={40} cy={26 + at * 30} r={4}/>}
        <text className="drawn-caption" x={60} y={30 + at * 30} textAnchor="start">{fold}</text>
      </g>)}
    <polyline className="arrow hollow drawn" points="180,17 190,17 190,125 180,125"/>
    <text className="drawn-caption" x={200} y={75} textAnchor="start">name="group"</text>
  </Diagram>;
