import {FC, useId, useReducer} from 'react';
import {createPath} from 'react-router';
import {maybe, has, not} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {CarriedLink} from '@navigation/carriedLink';
import {ChartKind, chartKinds} from '../chartKinds';
import {drawingPartAddress} from '../chosenChart';
import {chartsBook} from '../partPages';
import {feedStatus} from './feedStatus';
import {classes} from '@components';
import {marketReads} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {useDesk, desk} from '../desk';
import {useDeskReport} from '../deskReport';
import {HandOffCause, ChartHandOff, nextFocus} from './nextFocus';
import {useChartTravel} from './useChartTravel';
import {AddMenu} from './AddMenu';
import {Grip} from './Grip';
import {PriceChart} from '../PriceChart';
import {Candles} from '../Candles';
import {Pressure} from '../Pressure';
import {Pie} from '../Pie';
import './ChartDesk.css';

// for a key pressed after a mouse press, Firefox draws no focus ring unless it is asked to
const focusOptions: Record<HandOffCause, FocusOptions> = {key: {focusVisible: true}, press: {}};

const drawnIn = `in part ${chartsBook.ordinalOf('draw-the-chart')}`;

const doorwayNames: Record<ChartKind, string> = {
  price: `Draw the price line ${drawnIn}`,
  candles: `Draw the candles ${drawnIn}`,
  pressure: `Draw the pressure ${drawnIn}`,
  pie: `Draw the pie ${drawnIn}`
};

export const ChartDesk: FC = () => {
  const {tradeProduct} = useEnvironment();
  const status = useMarketRead(marketReads.feedStatus);
  const {seats, charts, absentKinds, add, remove, reorder} = useDesk();
  const {said, reported} = useDeskReport();
  const reportLabel = useId();
  const [{handOff}, dispatch] = useReducer(nextFocus.reduce, nextFocus.initial);
  const takesFocus = ({cause}: ChartHandOff) => (doorway: HTMLAnchorElement | null): void => {
    maybe(doorway).map(drawn => {
      drawn.focus(focusOptions[cause]);
      dispatch(nextFocus.given());
    });
  };
  const removed = (cause: HandOffCause) => (at: number): void => {
    desk.atAfterRemoval(at, seats.length)
      .map(next => dispatch(nextFocus.handedOn({handOff: {kind: seats[next].kind, cause}})));
    remove(at);
    reported({type: 'removed', kind: seats[at].kind}, desk.without(at, seats));
  };
  const toldMoved = (from: number, to: number): void =>
    reported({type: 'moved', kind: seats[from].kind, landedAt: to, outOf: seats.length}, desk.seated(from, to, seats));
  const {arranged, unlessInMotion, isArmed, arm, disarm, dress, lift, travel, release, keys, settled} =
    useChartTravel({
      seats: seats.length,
      charts,
      onMovedByKey: (from, to) => {
        reorder(from, to);
        toldMoved(from, to);
      },
      onCarried: toldMoved,
      onPlaced: (from, to) => reorder(from, to, {replace: true}),
      onRemoved: removed('key')
    });
  const removedByPress = unlessInMotion(removed('press'));
  const added = unlessInMotion((kind: ChartKind): void => {
    if (absentKinds.length === 1) dispatch(nextFocus.handedOn({handOff: {kind, cause: 'press'}}));
    add(kind);
    reported({type: 'added', kind}, desk.added(kind, seats));
  });
  const plural = seats.length > 1;

  return <>
    <header className="desk-controls veiled-rule-below">
      <p className="paragraph bold ink">{`Bitcoin, live: every ${tradeProduct} trade on Coinbase`}</p>
      <output className={classes.of('status', 'muted-ink', 'tracked', feedStatus.lampLook[status])} aria-label="feed">{feedStatus.words[status]}</output>
      <AddMenu onChosen={added}/>
    </header>
    <ol className="chart-list reorderable" aria-label="charts">{arranged(seats).map(({kind}, at) => {
      const dismissal = plural && <button type="button" className="remove-chart borderless unfilled glyph-icon muted-ink"
        aria-label="remove chart" tabIndex={-1} onClick={() => removedByPress(at)}>×</button>;
      return <li key={kind}
        className={classes.of('raised-card', dress(at))}
        onAnimationEnd={settled(at)}
        draggable={isArmed(at)}
        onDragStart={lift(at, chartKinds.names[kind])}
        onDragOver={travel}
        onDrop={event => event.preventDefault()}
        onDragEnd={release}>
        <CarriedLink className="doorway focal" to={createPath(drawingPartAddress.of(kind))} onKeyDown={keys(at)}
          ref={handOff?.kind === kind ? takesFocus(handOff) : undefined}>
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
      announces:</span> <output aria-labelledby={reportLabel}>{said}</output>{not(has(said)) && 'nothing yet'}</p>
  </>;
};
