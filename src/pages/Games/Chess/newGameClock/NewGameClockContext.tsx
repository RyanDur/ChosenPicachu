import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useLocation} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useSettledAt} from '@navigation/settled';
import {ClockChoices, clockInTheAddress, useClockChosen} from '../clock';
import {amountsTyped} from './amountsTyped';
import {NewGameClock, TheNewGameClock} from './theNewGameClock';

const millisecondsUntilStill = 200;

export const NewGameClockContext: FC<PropsWithChildren> = ({children}) => {
  const {chosen: written, chooses, replaces} = useClockChosen();
  const location = useLocation();
  const {key: visit} = location;
  const settledAt = useSettledAt();
  const [amounts, dispatch] = useReducer(amountsTyped.reduce, visit, amountsTyped.initial);
  if (amounts.visit !== visit) dispatch(amountsTyped.addressChanged(visit, written));
  const {unwritten} = amounts;
  const chosen: ClockChoices = {...written, ...unwritten};

  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(replaces);
  };
  const writesOnceStill = useEffectEvent(writes);

  useEffect(() => {
    const still = maybe(unwritten)
      .map(() => setTimeout(() => writesOnceStill(), millisecondsUntilStill))
      .orElse(undefined);
    return () => clearTimeout(still);
  }, [unwritten]);

  const newGameClock: TheNewGameClock = {
    ...chosen,
    clock: clockInTheAddress.clockFrom(chosen).orElse(undefined),
    limitsSaid: amountsTyped.limitsSaid(amounts),
    chooses: changed => {
      dispatch(amountsTyped.limitsCleared());
      chooses(changed);
    },
    typesTheTime: typed => dispatch(amountsTyped.timeTyped(chosen['games-unit'], typed)),
    typesWhatIsAdded: typed => dispatch(amountsTyped.addedTyped(typed)),
    leavesTheField: writes
  };
  return <NewGameClock.Provider value={newGameClock}>{children}</NewGameClock.Provider>;
};
