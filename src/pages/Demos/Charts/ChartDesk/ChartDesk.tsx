import {FC, useId} from 'react';
import {createPath} from 'react-router';
import {has, not} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {CarriedLink} from '@navigation/carriedLink';
import {ChartKind, chartKinds} from '../chartKinds';
import {drawingPartAddress} from '../chosenChart';
import {chartsBook} from '../partPages';
import {feedStatus} from './feedStatus';
import {classes} from '@components';
import {marketReads} from '@components/market';
import {useMarketRead} from '@components/market/Trading';
import {useDesk} from '../desk';
import {useDeskReport} from '../deskReport';
import {useChartTravel} from './useChartTravel';
import {useDeskChanges} from './useDeskChanges';
import {AddMenu} from './AddMenu';
import {Grip} from './Grip';
import {PriceChart} from '../PriceChart';
import {Candles} from '../Candles';
import {Pressure} from '../Pressure';
import {Pie} from '../Pie';
import './ChartDesk.css';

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
  const {seats, charts} = useDesk();
  const {said} = useDeskReport();
  const reportLabel = useId();
  const {added, removedBy, carried, placed, movedByKey, focusRefFor} = useDeskChanges();
  const {arranged, unlessInMotion, isArmed, arm, disarm, dress, lift, travel, release, keys, settled} =
    useChartTravel({
      seats: seats.length,
      charts,
      onMovedByKey: movedByKey,
      onCarried: carried,
      onPlaced: placed,
      onRemoved: removedBy('key')
    });
  const removedByPress = unlessInMotion(removedBy('press'));
  const plural = seats.length > 1;

  return <>
    <header className="desk-controls veiled-rule-below">
      <p className="paragraph bold ink">{`Bitcoin, live: every ${tradeProduct} trade on Coinbase`}</p>
      <output className={classes.of('status', 'muted-ink', 'tracked', feedStatus.lampLook[status])} aria-label="feed">{feedStatus.words[status]}</output>
      <AddMenu onChosen={unlessInMotion(added)}/>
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
          ref={focusRefFor(kind)}>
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
