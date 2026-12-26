import {useState} from 'react';
import {Maybe, nothing, some} from '@ryandur/sand';

type HandOff<Control extends string> = {readonly to: Maybe<Control>; readonly count: number};

type FocusHandOff<Control extends string> = {
  readonly handTo: (control: Control) => void;
  readonly takes: (control: Control) => boolean;
  readonly keyOf: (control: Control) => string;
};

export const useFocusHandOff = <Control extends string>(): FocusHandOff<Control> => {
  const [handOff, setHandOff] = useState<HandOff<Control>>({to: nothing(), count: 0});
  const takes = (control: Control): boolean => handOff.to.map(to => to === control).orElse(false);
  return {
    handTo: control => setHandOff(({count}) => ({to: some(control), count: count + 1})),
    takes,
    keyOf: control => takes(control) ? `${control} handed the focus ${handOff.count}` : control
  };
};
