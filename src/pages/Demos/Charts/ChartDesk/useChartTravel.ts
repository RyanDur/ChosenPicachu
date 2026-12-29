import {AnimationEvent, DragEvent, KeyboardEvent, useEffectEvent, useLayoutEffect, useReducer} from 'react';
import {flushSync} from 'react-dom';
import {useLocation} from 'react-router';
import {not} from '@ryandur/sand';
import {classes} from '@components';
import {crossing} from '../../DragAndDrop';
import {chartTravel} from './chartTravel';
import {chartTravelChange} from './chartTravelChange';

type Travel = {
  seats: number;
  charts: string;
  onMovedByKey: (from: number, to: number) => void;
  onCarried: (from: number, to: number) => void;
  onPlaced: (from: number, to: number) => void;
  onRemoved: (at: number) => void;
};

export const useChartTravel = ({seats, charts, onMovedByKey, onCarried, onPlaced, onRemoved}: Travel) => {
  const [carry, dispatch] = useReducer(chartTravel.reduce, chartTravel.initial);
  const {armed, pointerYAtLastSeat, heldHeight, pushed, seated, placed, landing} = carry;
  const seatings = seated.map(({count}) => count).orElse(0);
  const tellsTheSeat = useEffectEvent(() =>
    seated.map(({to}) => chartTravel.liftedFrom(carry, charts).map(from => onCarried(from, to))));
  useLayoutEffect(() => {
    tellsTheSeat();
  }, [seatings]);
  const placings = placed.map(({count}) => count).orElse(0);
  const placesTheCarriedChart = useEffectEvent(() => placed.map(({from, to}) => onPlaced(from, to)));
  useLayoutEffect(() => {
    placesTheCarriedChart();
  }, [placings]);

  const {key: visit} = useLocation();
  const landsTheMove = useEffectEvent(() => {
    if (landing.map(() => true).orElse(false)) dispatch(chartTravelChange.landed());
  });
  useLayoutEffect(() => {
    landsTheMove();
  }, [visit]);

  const arranged = <Item>(items: readonly Item[]): readonly Item[] => chartTravel.arranged(items, carry, charts);

  const unlessInMotion = <Args extends readonly unknown[]>(write: (...args: Args) => void) => (...args: Args): void => {
    if (not(chartTravel.inMotion(carry, charts))) write(...args);
  };
  const movedByKey = unlessInMotion((from: number, to: number, chart: HTMLElement) => {
    // a scroll measures the chart where it is drawn, and the router draws the move in this step only because no route
    // has a loader or middleware and its transitions are off (hydrateTheSite.tsx)
    flushSync(() => onMovedByKey(from, to));
    chart.scrollIntoView({block: 'nearest'});
  });
  const removedByKey = unlessInMotion(onRemoved);

  const isArmed = (at: number) => armed.map(gripped => gripped === at).orElse(false);

  const arm = (at: number) => dispatch(chartTravelChange.armed({at}));

  const disarm = () => dispatch(chartTravelChange.disarmed());

  const dress = (at: number) => classes.of('chart-place', 'focal-ringed',
    chartTravel.heldAt(carry, charts).map(held => held === at).orElse(false) && 'hide',
    pushed[at] && 'chart-pushed',
    pushed[at] === 'up' && 'upward',
    pushed[at] === 'down' && 'downward');

  const lift = (at: number, name: string) => (event: DragEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (chartTravel.inMotion(carry, charts)) {
      event.preventDefault();
      return;
    }
    // Safari on a phone ends a drag that carries no data
    event.dataTransfer.setData('text/plain', name);
    event.dataTransfer.effectAllowed = 'move';
    const {height} = event.currentTarget.getBoundingClientRect();
    dispatch(chartTravelChange.lifted({at, pointer: event.pageY, height, charts}));
  };

  const travel = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    chartTravel.heldAt(carry, charts).map(held => {
      const pointer = event.pageY;
      const to = crossing.strayedTo(pointer, pointerYAtLastSeat, heldHeight / 3, held);
      if (to === held || to < 0 || to >= seats) {
        return;
      }
      // a release in the same batch would place the move from before this swap
      flushSync(() => dispatch(chartTravelChange.swapped({held, to, pointer})));
    });
  };

  const release = () => dispatch(chartTravelChange.released({charts}));

  const keys = (at: number) => (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const to = Math.min(Math.max(at + (event.key === 'ArrowDown' ? 1 : -1), 0), seats - 1);
      if (to !== at) {
        movedByKey(at, to, event.currentTarget);
      }
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && seats > 1) {
      event.preventDefault();
      removedByKey(at);
    }
  };

  const settled = (at: number) => ({target, currentTarget}: AnimationEvent<HTMLElement>) => {
    // the gate opens in the slide's own step, so a dragover at continuous priority can't outrun it
    if (target === currentTarget) flushSync(() => dispatch(chartTravelChange.settled({at})));
  };

  return {arranged, unlessInMotion, isArmed, arm, disarm, dress, lift, travel, release, keys, settled};
};
