import {useState} from 'react';
import {Maybe, nothing, some} from '@ryandur/sand';

type HandOff = {readonly to: Maybe<string>; readonly count: number};

type FocusHandOff = {
  readonly handTo: (target: string) => void;
  readonly takes: (target: string) => boolean;
  readonly keyOf: (target: string) => string;
};

export const useFocusHandOff = (): FocusHandOff => {
  const [handOff, setHandOff] = useState<HandOff>({to: nothing(), count: 0});
  const takes = (target: string): boolean => handOff.to.map(to => to === target).orElse(false);
  return {
    handTo: target => setHandOff(({count}) => ({to: some(target), count: count + 1})),
    takes,
    keyOf: target => takes(target) ? `${target} handed the focus ${handOff.count}` : target
  };
};
