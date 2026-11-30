import {Entry, Item, Menu} from '@components/Menu';
import {FC, PropsWithChildren, useState} from 'react';
import {Link} from 'react-router';
import {maybe, Maybe, has, not} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useCarriedAddress} from '@pages/Demos/useCarriedAddress';
import {chartKinds} from './chart-kinds';
import {chartsBook} from './charts-book';
import {feedStatus} from './feed-status';
import {classNames, useHydrated} from '@components';
import {marketReads} from '../Market';
import {useMarketRead} from '../Market/Trading';
import {useDesk} from './useDesk';
import {desk} from './desk';
import {useChartTravel} from './useChartTravel';
import {Grip} from './Grip';
import {Dismissal} from './Dismissal';
import {PriceChart} from './PriceChart';
import {Candles} from './Candles';
import {Pressure} from './Pressure';
import {Pie} from './Pie';
import {LeftOutLine} from './LeftOutLine';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import './Workspace.css';

const doorwayAt = (at: number, pressed: Element): Maybe<HTMLElement> =>
  maybe(pressed.closest('li'))
    .mBind(removed => maybe(removed.parentElement))
    .mBind(list => maybe(list.children[at]))
    .mBind(neighbor => maybe([...neighbor.children].find(child => child instanceof HTMLAnchorElement)));

export const Workspace: FC<PropsWithChildren> = ({children}) => {
  const {tradeProduct} = useEnvironment();
  const carried = useCarriedAddress();
  const status = useMarketRead(marketReads.feedStatus);
  const {seats, absentKinds, add, remove, reorder} = useDesk();
  const [report, setReport] = useState('');
  const hydrated = useHydrated();
  const nameAt = (at: number): string => chartKinds.names[seats[at].kind];
  const removed = (at: number, pressed: Element): void => {
    desk.atAfterRemoval(at, seats.length).mBind(next => doorwayAt(next, pressed)).map(link => link.focus());
    remove(at);
    setReport(`${nameAt(at)} removed`);
  };
  const {isArmed, arm, disarm, dress, lift, travel, release, keys, settled} =
    useChartTravel({
      seats: seats.length,
      onSeated: (from, to, options) => {
        reorder(from, to, options);
        setReport(`${nameAt(from)} moved to ${to + 1} of ${seats.length}`);
      },
      onRemoved: removed
    });
  const plural = seats.length > 1;

  return <Exhibit name="A desk of charts, kept in the address">
    {children}
    <header className="desk-controls veiled-rule-below">
      <p className="paragraph bold ink">{`Bitcoin, live: every ${tradeProduct} trade on Coinbase`}</p>
      <output className={classNames('status', 'muted-ink', 'tracked', feedStatus.lamp[status])} aria-label="feed">{feedStatus.words[status]}</output>
      <output className="off-screen" aria-label="desk report">{report}</output>
      {has(absentKinds) &&
          <>
            <button type="button" className="add-chart rounded-corners button secondary circular round-glyph"
              popoverTarget="add-chart" disabled={not(hydrated)}
              aria-label="Add a chart">+
            </button>
            <Menu id="add-chart" tabIndex={-1} popover="auto" className="card rounded-corners lifted"
              aria-label="charts to add">
              {absentKinds.map(kind =>
                <Entry key={kind}>
                  <Item className="sub-title"
                    popoverTarget="add-chart" popoverTargetAction="hide"
                    onClick={() => {
                      add(kind);
                      setReport(`${chartKinds.names[kind]} added`);
                    }}>{chartKinds.names[kind]}</Item>
                </Entry>)}
            </Menu>
          </>}
    </header>
    <ol className="chart-list reorderable" aria-label="charts">{seats.map(({kind}, at) => {
      const dismissal = plural && <Dismissal onRemoved={pressed => removed(at, pressed)}/>;
      return <li key={kind}
        className={classNames('card rounded-corners lifted', dress(at))}
        onAnimationEnd={settled}
        draggable={isArmed(at)}
        onDragStart={lift(at)}
        onDragOver={travel}
        onDrop={event => event.preventDefault()}
        onDragEnd={release}>
        <Link className="doorway focal" to={carried(chartsBook.address(kind))} onKeyDown={keys(at)}>
          <span className="off-screen">{`${chartKinds.names[kind]} tutorial`}</span>
        </Link>
        {plural && <Grip onPressed={() => arm(at)} onReleased={disarm}/>}
        {chartKinds.match(kind, {
          price: () => <PriceChart id={`chart-${kind}`}>{dismissal}</PriceChart>,
          candles: () => <Candles id={`chart-${kind}`}>{dismissal}</Candles>,
          pressure: () => <Pressure>{dismissal}</Pressure>,
          pie: () => <Pie>{dismissal}</Pie>
        }).orNull()}
      </li>;
    })}
    </ol>
    <LeftOutLine/>
    <ExhibitFoot>
      <strong className="bold">A desk of charts, kept in the address.</strong> Add, move and remove charts, and the
      address changes with them.
    </ExhibitFoot>
  </Exhibit>;
};
