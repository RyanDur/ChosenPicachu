import {useContext, useMemo} from 'react';
import {Maybe} from '@ryandur/sand';
import {NumbersShown} from '../ReaderSettings';
import {ReaderChoices} from './readerChose';
import {TheReadersChoices} from './theReadersChoices';

type ReadersChoices = {
  numbersOr: (fallback: NumbersShown) => NumbersShown;
  whenChosen: (then: (choices: ReaderChoices) => void) => void;
};

const readersChoices = (chosen: Maybe<ReaderChoices>): ReadersChoices => ({
  numbersOr: fallback => chosen.map(({numbers}) => numbers).orElse(fallback),
  whenChosen: then => {
    chosen.map(then);
  }
});

export const useReadersChoices = (): ReadersChoices => {
  const chosen = useContext(TheReadersChoices);
  return useMemo(() => readersChoices(chosen), [chosen]);
};
