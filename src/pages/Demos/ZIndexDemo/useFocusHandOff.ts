import {useState} from 'react';
import {Maybe, nothing, some} from '@ryandur/sand';

type HandOff = {readonly to: Maybe<string>; readonly count: number};

type FocusHandOff = {
  readonly handTo: (control: string) => void;
  readonly takes: (control: string) => boolean;
  readonly keyOf: (control: string) => string;
};

export const useFocusHandOff = (): FocusHandOff => {
  const [handOff, setHandOff] = useState<HandOff>({to: nothing(), count: 0});
  const takes = (control: string): boolean => handOff.to.map(to => to === control).orElse(false);
  return {
    handTo: control => setHandOff(({count}) => ({to: some(control), count: count + 1})),
    takes,
    keyOf: control => takes(control) ? `${control} handed the focus ${handOff.count}` : control
  };
};
