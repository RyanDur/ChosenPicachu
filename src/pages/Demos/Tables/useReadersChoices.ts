import {useContext, useMemo} from 'react';
import {Maybe} from '@ryandur/sand';
import {NumbersShown} from '../ReaderSettings';
import {ReaderChoices} from './readerChose';
import {TheReadersChoices} from './theReadersChoices';

type ReadersChoices = {
  numbersOr: (fallback: NumbersShown) => NumbersShown;
  whenChosen: (then: (choices: ReaderChoices) => void) => void;
  settledWhen: (applied: boolean) => boolean;
};

const readersChoices = (chosen: Maybe<ReaderChoices>): ReadersChoices => ({
  numbersOr: fallback => chosen.map(({numbers}) => numbers).orElse(fallback),
  whenChosen: then => {
    chosen.map(then);
  },
  settledWhen: applied => chosen.map(() => applied).orElse(true)
});

export const useReadersChoices = (): ReadersChoices => {
  const chosen = useContext(TheReadersChoices);
  return useMemo(() => readersChoices(chosen), [chosen]);
};
