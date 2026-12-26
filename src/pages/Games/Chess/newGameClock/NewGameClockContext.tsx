import {FC, PropsWithChildren, useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useSettledAt} from '@navigation/settled';
import {ClockChoices, clockInTheAddress, useClockChosen} from '../clock';
import {useWrittenOnceStill} from '../useWrittenOnceStill';
import {amountsTyped} from './amountsTyped';
import {NewGameClock, TheNewGameClock} from './theNewGameClock';

export const NewGameClockContext: FC<PropsWithChildren> = ({children}) => {
  const {chosen: shown, chooses, replaces} = useClockChosen();
  const location = useLocation();
  const {key: visit} = location;
  const replaced = useNavigationType() === NavigationType.Replace;
  const settledAt = useSettledAt();
  const [amounts, dispatch] = useReducer(amountsTyped.reduce, visit, amountsTyped.initial);
  if (amounts.visit !== visit) dispatch(amountsTyped.addressChanged({visit, shown, replaced}));
  const {unwritten} = amounts;
  const chosen: ClockChoices = {...shown, ...unwritten};

  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(sent => {
      dispatch(amountsTyped.writeStarted({amounts: sent}));
      replaces(sent);
    });
  };
  useWrittenOnceStill(writes, unwritten);

  const newGameClock: TheNewGameClock = {
    ...chosen,
    clock: clockInTheAddress.clockFrom(chosen).orElse(undefined),
    limitsSaid: amountsTyped.limitsSaid(amounts),
    chooses: changed => {
      dispatch(amountsTyped.limitsCleared());
      chooses(changed);
    },
    typesTheTime: typed => dispatch(amountsTyped.timeTyped({unit: chosen['games-unit'], typed})),
    typesWhatIsAdded: typed => dispatch(amountsTyped.addedTyped({typed})),
    leavesTheField: writes
  };
  return <NewGameClock.Provider value={newGameClock}>{children}</NewGameClock.Provider>;
};
