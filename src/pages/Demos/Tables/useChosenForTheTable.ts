import {useContext, useMemo} from 'react';
import {Maybe} from '@ryandur/sand';
import {NumbersShown} from '../ReaderSettings';
import {ReaderChoices} from './choicesMessage';
import {ReaderChoicesContext} from './readerChoicesContext';

type ChosenForTheTable = {
  numbersOr: (fallback: NumbersShown) => NumbersShown;
  whenChosen: (tell: (choices: ReaderChoices) => void) => void;
  settledWhen: (doneWaiting: boolean) => boolean;
};

const chosenForTheTable = (chosen: Maybe<ReaderChoices>): ChosenForTheTable => ({
  numbersOr: fallback => chosen.map(({numbers}) => numbers).orElse(fallback),
  whenChosen: tell => {
    chosen.map(tell);
  },
  settledWhen: doneWaiting => chosen.map(() => doneWaiting).orElse(true)
});

export const useChosenForTheTable = (): ChosenForTheTable => {
  const chosen = useContext(ReaderChoicesContext);
  return useMemo(() => chosenForTheTable(chosen), [chosen]);
};
