import {FC, PropsWithChildren, useReducer} from 'react';
import {useLocation} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useSettledAt} from '@navigation/settled';
import {ClockChoices, clockInTheAddress, useClockChosen} from '../clock';
import {useWrittenOnceStill} from '../useWrittenOnceStill';
import {amountsTyped} from './amountsTyped';
import {NewGameClock, TheNewGameClock} from './theNewGameClock';

export const NewGameClockContext: FC<PropsWithChildren> = ({children}) => {
  const {chosen: written, chooses, replaces} = useClockChosen();
  const location = useLocation();
  const {key: visit} = location;
  const settledAt = useSettledAt();
  const [amounts, dispatch] = useReducer(amountsTyped.reduce, visit, amountsTyped.initial);
  if (amounts.visit !== visit) dispatch(amountsTyped.addressChanged({visit, shown: written}));
  const {unwritten} = amounts;
  const chosen: ClockChoices = {...written, ...unwritten};

  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(choices => {
      dispatch(amountsTyped.written());
      replaces(choices);
    });
  };
  useWrittenOnceStill(writes, unwritten);

  const newGameClock: TheNewGameClock = {
    ...chosen,
    clock: clockInTheAddress.clockFrom(chosen).orElse(undefined),
    limitsSaid: amountsTyped.limitsSaid(amounts),
    emptied: amounts.emptied,
    chooses: changed => {
      dispatch(amountsTyped.limitsCleared());
      chooses(changed);
    },
    typesTheTime: typed => dispatch(amountsTyped.timeTyped({unit: chosen['games-unit'], typed})),
    typesWhatIsAdded: typed => dispatch(amountsTyped.addedTyped({typed})),
    empties: amount => dispatch(amountsTyped.amountEmptied({amount})),
    leavesTheField: () => {
      dispatch(amountsTyped.fieldLeft());
      writes();
    }
  };
  return <NewGameClock.Provider value={newGameClock}>{children}</NewGameClock.Provider>;
};
