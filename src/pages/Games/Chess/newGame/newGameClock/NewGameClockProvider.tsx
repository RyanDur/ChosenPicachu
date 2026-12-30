import {FC, PropsWithChildren, useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useSettledCheck} from '@navigation/settled';
import {ClockChoices, clockInTheAddress, useClockChosen} from '../../chessAddress';
import {useWrittenOnceStill} from '../../useWrittenOnceStill';
import {amountsDraft} from './amountsDraft';
import {NewGameClock, NewGameClockContext} from './newGameClockContext';

export const NewGameClockProvider: FC<PropsWithChildren> = ({children}) => {
  const {chosen: shown, chooses, replaces} = useClockChosen();
  const location = useLocation();
  const {key: visit} = location;
  const replaced = useNavigationType() === NavigationType.Replace;
  const settledAt = useSettledCheck();
  const [amounts, dispatch] = useReducer(amountsDraft.reduce, visit, amountsDraft.initial);
  if (amounts.visit !== visit) dispatch(amountsDraft.addressChanged({visit, shown, replaced}));
  const {unwritten} = amounts;
  const chosen: ClockChoices = {...shown, ...unwritten};

  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(sent => {
      dispatch(amountsDraft.writeStarted({sent}));
      replaces(sent);
    });
  };
  useWrittenOnceStill(writes, unwritten);

  const newGameClock: NewGameClock = {
    ...chosen,
    clock: clockInTheAddress.from(chosen).orElse(undefined),
    limitsSaid: amountsDraft.limitsSaid(amounts),
    chooses: changed => {
      dispatch(amountsDraft.limitsCleared());
      chooses(changed);
    },
    typesTheTime: typed => dispatch(amountsDraft.timeTyped({
      unit: chosen['games-unit'], typed, timeShown: chosen['games-time']
    })),
    emptiesTheTime: () => dispatch(amountsDraft.timeEmptied()),
    typesWhatIsAdded: typed => dispatch(amountsDraft.addedTyped({typed})),
    leavesTheField: () => {
      dispatch(amountsDraft.fieldLeft());
      writes();
    }
  };
  return <NewGameClockContext.Provider value={newGameClock}>{children}</NewGameClockContext.Provider>;
};
