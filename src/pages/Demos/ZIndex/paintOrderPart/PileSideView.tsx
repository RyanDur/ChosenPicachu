import {FC, Fragment} from 'react';
import {Arrow} from '../../tutorial/drawing';

export type DrawnCard = {className: 'drawn-piece' | 'drawn-topmost'; says: string};

export const PileSideView: FC<{cards: [DrawnCard, DrawnCard, DrawnCard]; under: string}> = ({cards, under}) => <>
  <text className="drawn-caption" x={60} y={14} textAnchor="middle">the reader</text>
  <Arrow through={[{x: 60, y: 22}, {x: 60, y: 50}]}/>
  {cards.map(({className, says}, at) => <Fragment key={says}>
    <rect className={className} x={20} y={60 + at * 28} width={180} height={16}/>
    <text className="drawn-caption" x={205} y={72 + at * 28} textAnchor="start">{says}</text>
  </Fragment>)}
  <rect className="drawn-native" x={10} y={144} width={200} height={16}/>
  <text className="drawn-caption" x={218} y={156} textAnchor="start">the page</text>
  <text className="drawn-caption" x={114} y={184} textAnchor="middle">{under}</text>
</>;
