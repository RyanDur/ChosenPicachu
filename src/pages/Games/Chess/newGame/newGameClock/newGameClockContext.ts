import {createContext} from 'react';
import {Clock} from '@components/chess/clock';
import {ClockChoices, clockInTheAddress} from '../../clockInTheAddress';

export type NewGameClock = ClockChoices & {
  readonly clock?: Clock;
  readonly limitsSaid: string;
  readonly chooses: (changed: Partial<ClockChoices>) => void;
  readonly typesTheTime: (typed: number) => void;
  readonly emptiesTheTime: () => void;
  readonly typesWhatIsAdded: (typed: number) => void;
  readonly leavesTheField: () => void;
};

export const NewGameClockContext = createContext<NewGameClock>({
  ...clockInTheAddress.atFirst,
  limitsSaid: '',
  chooses: () => undefined,
  typesTheTime: () => undefined,
  emptiesTheTime: () => undefined,
  typesWhatIsAdded: () => undefined,
  leavesTheField: () => undefined
});
