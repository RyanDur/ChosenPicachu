import {createContext} from 'react';
import {Clock} from '@components/chess/clock';
import {ClockChoices, addressClock} from '../../chessAddress';

export type NewGameClock = ClockChoices & {
  readonly clock?: Clock;
  readonly limitsSaid: string;
  readonly chooses: (changed: Partial<ClockChoices>) => void;
  readonly typesTime: (typed: number) => void;
  readonly emptiesTime: () => void;
  readonly typesWhatIsAdded: (typed: number) => void;
  readonly leavesField: () => void;
};

export const NewGameClockContext = createContext<NewGameClock>({
  ...addressClock.atFirst,
  limitsSaid: '',
  chooses: () => undefined,
  typesTime: () => undefined,
  emptiesTime: () => undefined,
  typesWhatIsAdded: () => undefined,
  leavesField: () => undefined
});
