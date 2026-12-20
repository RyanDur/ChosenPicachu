import {createContext} from 'react';
import {Clock, ClockChoices, clockInTheAddress} from '../clock';

export type TheNewGameClock = ClockChoices & {
  readonly clock?: Clock;
  readonly limitSaid: string;
  readonly chooses: (changed: Partial<ClockChoices>) => void;
  readonly typesTheTime: (typed: number) => void;
  readonly typesWhatIsAdded: (typed: number) => void;
  readonly leavesTheField: () => void;
};

export const NewGameClock = createContext<TheNewGameClock>({
  ...clockInTheAddress.atFirst,
  limitSaid: '',
  chooses: () => undefined,
  typesTheTime: () => undefined,
  typesWhatIsAdded: () => undefined,
  leavesTheField: () => undefined
});
