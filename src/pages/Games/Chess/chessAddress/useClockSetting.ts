import {not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {Clock} from '@components/chess/clock';
import {ClockChoices, addressClock} from './addressClock';

type ClockSetting = {
  readonly chosen: ClockChoices;
  readonly clock?: Clock;
  readonly chooses: (changed: Partial<ClockChoices>) => void;
  readonly replaces: (changed: Partial<ClockChoices>) => void;
};

export const useClockSetting = (): ClockSetting => {
  const {keep, ...shown} = useDecodedSearchParams<ClockChoices, ClockChoices>(
    addressClock.params, addressClock.atFirst
  );
  const chosen = addressClock.taken({
    'games-clock': shown['games-clock'],
    'games-time': shown['games-time'],
    'games-unit': shown['games-unit'],
    'games-added': shown['games-added'],
    'games-days': shown['games-days']
  });
  const keeps = (replace: boolean) => (changed: Partial<ClockChoices>): void => {
    const written = addressClock.written({...chosen, ...changed});
    keep(written, {replace, without: addressClock.names.filter(name => not(name in written))});
  };
  return {
    chosen,
    clock: addressClock.from(chosen).orElse(undefined),
    chooses: keeps(false),
    replaces: keeps(true)
  };
};
