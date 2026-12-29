import {FC, PropsWithChildren, useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useSettledCheck} from '@navigation/settled';
import {ClockChoices, clockInTheAddress} from '../../clockInTheAddress';
import {useClockChosen} from '../../useClockChosen';
import {useWrittenOnceStill} from '../../useWrittenOnceStill';
import {amountsTyped} from './amountsTyped';
import {NewGameClock, NewGameClockContext} from './newGameClockContext';

export const NewGameClockProvider: FC<PropsWithChildren> = ({children}) => {
  const {chosen: shown, chooses, replaces} = useClockChosen();
  const location = useLocation();
  const {key: visit} = location;
  const replaced = useNavigationType() === NavigationType.Replace;
  const settledAt = useSettledCheck();
  const [amounts, dispatch] = useReducer(amountsTyped.reduce, visit, amountsTyped.initial);
  if (amounts.visit !== visit) dispatch(amountsTyped.addressChanged({visit, shown, replaced}));
  const {unwritten} = amounts;
  const chosen: ClockChoices = {...shown, ...unwritten};

  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(sent => {
      dispatch(amountsTyped.writeStarted({sent}));
      replaces(sent);
    });
  };
  useWrittenOnceStill(writes, unwritten);

  const newGameClock: NewGameClock = {
    ...chosen,
    clock: clockInTheAddress.from(chosen).orElse(undefined),
    limitsSaid: amountsTyped.limitsSaid(amounts),
    chooses: changed => {
      dispatch(amountsTyped.limitsCleared());
      chooses(changed);
    },
    typesTheTime: typed => dispatch(amountsTyped.timeTyped({
      unit: chosen['games-unit'], typed, timeShown: chosen['games-time']
    })),
    emptiesTheTime: () => dispatch(amountsTyped.timeEmptied()),
    typesWhatIsAdded: typed => dispatch(amountsTyped.addedTyped({typed})),
    leavesTheField: () => {
      dispatch(amountsTyped.fieldLeft());
      writes();
    }
  };
  return <NewGameClockContext.Provider value={newGameClock}>{children}</NewGameClockContext.Provider>;
};
