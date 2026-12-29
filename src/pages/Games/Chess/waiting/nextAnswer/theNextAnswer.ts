import {createContext, RefCallback} from 'react';

type TheNextAnswer = {
  readonly isOn: (challengeId: string) => boolean;
  readonly goesOnFrom: (at: number) => void;
  readonly keepsThePlayHeading: RefCallback<HTMLElement>;
};

export const TheNextAnswer = createContext<TheNextAnswer>({
  isOn: () => false, goesOnFrom: () => undefined, keepsThePlayHeading: () => undefined
});
