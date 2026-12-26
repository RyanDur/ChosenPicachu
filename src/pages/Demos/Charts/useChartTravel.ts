import {DragEvent, KeyboardEvent, useReducer} from 'react';
import {classes} from '@components';
import {crossing} from '../DragAndDrop';
import {chartTravel} from './chart-travel';
import {chartTravelChange} from './chart-travel-change';

type Travel = {
  seats: number;
  onSeated: (from: number, to: number, options?: {replace?: boolean}) => void;
  onRemoved: (at: number, pressed: Element) => void;
};

export const useChartTravel = ({seats, onSeated, onRemoved}: Travel) => {
  const [carry, dispatch] = useReducer(chartTravel.reduce, chartTravel.initial);
  const {armed, aloft, pointerYAtLastSeat, heldHeight, pushed} = carry;

  const isArmed = (at: number) => armed.map(gripped => gripped === at).orElse(false);

  const arm = (at: number) => dispatch(chartTravelChange.armed({at}));

  const disarm = () => dispatch(chartTravelChange.disarmed());

  const dress = (at: number) => classes.of('chart-place', 'focal-ringed',
    aloft.map(held => held === at).orElse(false) && 'hide',
    pushed[at] && 'chart-pushed',
    pushed[at] === 'up' && 'upward',
    pushed[at] === 'down' && 'downward');

  const lift = (at: number) => (event: DragEvent<HTMLElement>) => {
    event.dataTransfer.effectAllowed = 'move';
    const {height} = event.currentTarget.getBoundingClientRect();
    dispatch(chartTravelChange.lifted({at, pointer: event.pageY, height}));
  };

  const swap = (held: number, to: number, pointer: number) => {
    const swapped = chartTravelChange.swapped({held, to, pointer});
    const moved = chartTravel.reduce(carry, swapped).aloft.map(at => at !== held).orElse(false);
    if (moved) {
      dispatch(swapped);
      onSeated(held, to, {replace: true});
    }
  };

  const travel = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    aloft.map(held => {
      const pointer = event.pageY;
      const to = crossing.strayedTo(pointer, pointerYAtLastSeat, heldHeight / 3, held);
      if (to === held || to < 0 || to >= seats) {
        return;
      }
      swap(held, to, pointer);
    });
  };

  const release = () => dispatch(chartTravelChange.released());

  const keys = (at: number) => (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const to = Math.min(Math.max(at + (event.key === 'ArrowDown' ? 1 : -1), 0), seats - 1);
      if (to !== at) {
        onSeated(at, to);
      }
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && seats > 1) {
      event.preventDefault();
      onRemoved(at, event.currentTarget);
    }
  };

  const settled = () => dispatch(chartTravelChange.settled());

  return {isArmed, arm, disarm, dress, lift, travel, release, keys, settled};
};
