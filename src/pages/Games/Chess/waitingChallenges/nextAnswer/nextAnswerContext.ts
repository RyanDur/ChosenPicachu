import {createContext, RefCallback} from 'react';

type NextAnswer = {
  readonly isOn: (challengeId: string) => boolean;
  readonly goesOnFrom: (at: number) => void;
  readonly keepsThePlayHeading: RefCallback<HTMLElement>;
};

export const NextAnswerContext = createContext<NextAnswer>({
  isOn: () => false, goesOnFrom: () => undefined, keepsThePlayHeading: () => undefined
});
