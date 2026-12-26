import {createContext} from 'react';
import {Clock, ClockChoices, clockInTheAddress} from '../clock';
import {TypedAmount} from './amountsTyped';

export type TheNewGameClock = ClockChoices & {
  readonly clock?: Clock;
  readonly limitsSaid: string;
  readonly emptied: readonly TypedAmount[];
  readonly chooses: (changed: Partial<ClockChoices>) => void;
  readonly typesTheTime: (typed: number) => void;
  readonly typesWhatIsAdded: (typed: number) => void;
  readonly empties: (amount: TypedAmount) => void;
  readonly leavesTheField: () => void;
};

export const NewGameClock = createContext<TheNewGameClock>({
  ...clockInTheAddress.atFirst,
  limitsSaid: '',
  emptied: [],
  chooses: () => undefined,
  typesTheTime: () => undefined,
  typesWhatIsAdded: () => undefined,
  empties: () => undefined,
  leavesTheField: () => undefined
});
