import {Entry, Item, Menu} from '@components/Menu';
import {FC, useId, useState} from 'react';
import {createPath} from 'react-router';
import {maybe, Maybe, has, not, nothing, some} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {CarriedLink} from '@navigation/carried-link';
import {chartKinds} from './chart-kinds';
import {ChartKind} from '../ReaderSettings';
import {firstPart} from './first-part';
import {feedStatus} from './feed-status';
import {classes, useHydrated} from '@components';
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
import './ChartDesk.css';
import {DemoButton} from '@pages/Demos/DemoButton';

const doorwayAt = (at: number, pressed: Element): Maybe<HTMLElement> =>
  maybe(pressed.closest('li'))
    .mBind(removed => maybe(removed.parentElement))
    .mBind(list => maybe(list.children[at]))
    .mBind(neighbor => maybe([...neighbor.children].find(child => child instanceof HTMLAnchorElement)));

const doorwayNames: Record<ChartKind, string> = {
  price: 'Draw the price line in part 1',
  candles: 'Draw the candles in part 1',
  pressure: 'Draw the pressure in part 1',
  pie: 'Draw the pie in part 1'
};

type Reported = {readonly said: string; readonly onDesk: string};
type DeskReport = {readonly reported: Maybe<Reported>; readonly seenOn: string};

export const ChartDesk: FC = () => {
  const {tradeProduct} = useEnvironment();
  const status = useMarketRead(marketReads.feedStatus);
  const {seats, charts, absentKinds, add, remove, reorder} = useDesk();
  const [deskReport, setDeskReport] = useState<DeskReport>({reported: nothing(), seenOn: charts});
  if (deskReport.seenOn !== charts) {
    setDeskReport({
      seenOn: charts,
      reported: deskReport.reported.mBind(reported => reported.onDesk === charts ? some(reported) : nothing())
    });
  }
  const setReported = (reported: Reported): void => setDeskReport(current => ({...current, reported: some(reported)}));
  const report = deskReport.reported.map(({said}) => said).orElse('');
  const reportLabel = useId();
  const hydrated = useHydrated();
  const nameAt = (at: number): string => chartKinds.names[seats[at].kind];
  const removed = (at: number, pressed: Element): void => {
    desk.atAfterRemoval(at, seats.length).mBind(next => doorwayAt(next, pressed)).map(link => link.focus());
    remove(at);
    setReported({said: `${nameAt(at)} removed`, onDesk: desk.without(at, seats)});
  };
  const {isArmed, arm, disarm, dress, lift, travel, release, keys, settled} =
    useChartTravel({
      seats: seats.length,
      onSeated: (from, to, options) => {
        reorder(from, to, options);
        setReported({said: `${nameAt(from)} moved to ${to + 1} of ${seats.length}`, onDesk: desk.seated(from, to, seats)});
      },
      onRemoved: removed
    });
  const plural = seats.length > 1;

  return <>
    <header className="desk-controls veiled-rule-below">
      <p className="paragraph bold ink">{`Bitcoin, live: every ${tradeProduct} trade on Coinbase`}</p>
      <output className={classes.of('status', 'muted-ink', 'tracked', feedStatus.lamp[status])} aria-label="feed">{feedStatus.words[status]}</output>
      {has(absentKinds) &&
          <>
            <DemoButton type="button" className="add-chart rounded-corners button secondary circular round-glyph"
              popoverTarget="add-chart" disabled={not(hydrated)}
              aria-label="Add a chart">+
            </DemoButton>
            <Menu id="add-chart" tabIndex={-1} popover="auto" className="card rounded-corners lifted"
              aria-label="charts to add">
              {absentKinds.map(kind =>
                <Entry key={kind}>
                  <Item className="sub-title"
                    popoverTarget="add-chart" popoverTargetAction="hide"
                    onClick={() => {
                      add(kind);
                      setReported({said: `${chartKinds.names[kind]} added`, onDesk: desk.added(kind, seats)});
                    }}>{chartKinds.names[kind]}</Item>
                </Entry>)}
            </Menu>
          </>}
    </header>
    <ol className="chart-list reorderable" aria-label="charts">{seats.map(({kind}, at) => {
      const dismissal = plural && <Dismissal onRemoved={pressed => removed(at, pressed)}/>;
      return <li key={kind}
        className={classes.of('card rounded-corners lifted', dress(at))}
        onAnimationEnd={settled}
        draggable={isArmed(at)}
        onDragStart={lift(at)}
        onDragOver={travel}
        onDrop={event => event.preventDefault()}
        onDragEnd={release}>
        <CarriedLink className="doorway focal" to={createPath(firstPart.building(kind))} onKeyDown={keys(at)}>
          <span className="off-screen">{doorwayNames[kind]}</span>
        </CarriedLink>
        {plural && <Grip onPressed={() => arm(at)} onReleased={disarm}/>}
        {chartKinds.match(kind, {
          price: () => <PriceChart id={`chart-${kind}`}>{dismissal}</PriceChart>,
          candles: () => <Candles id={`chart-${kind}`}>{dismissal}</Candles>,
          pressure: () => <Pressure>{dismissal}</Pressure>,
          pie: () => <Pie>{dismissal}</Pie>
        })}
      </li>;
    })}
    </ol>
    <p className="paragraph"><span id={reportLabel} className="bold">The desk report, which a screen reader
      announces:</span> <output aria-labelledby={reportLabel}>{report}</output>{not(has(report)) && 'nothing yet'}</p>
  </>;
};
