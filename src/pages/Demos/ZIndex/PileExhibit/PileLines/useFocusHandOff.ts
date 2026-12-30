import {useReducer} from 'react';
import {focusHandOffs} from './focusHandOffs';

type FocusHandOff<Control extends string> = {
  readonly handTo: (control: Control) => void;
  readonly takes: (control: Control) => boolean;
  readonly keyOf: (control: Control) => string;
};

export const useFocusHandOff = <Control extends string>(): FocusHandOff<Control> => {
  const [handOff, dispatch] = useReducer(focusHandOffs.reduce, focusHandOffs.initial);
  const takes = (control: Control): boolean => handOff.to.map(to => to === control).orElse(false);
  return {
    handTo: control => dispatch(focusHandOffs.handedOn({to: control})),
    takes,
    keyOf: control => takes(control) ? `${control} handed the focus ${handOff.count}` : control
  };
};
