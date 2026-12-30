import {useContext, useMemo} from 'react';
import {Maybe} from '@ryandur/sand';
import {NumberSet} from '../../readerSettings';
import {ReaderChoices} from '../readerChoices';
import {ReaderChoicesContext} from './readerChoicesContext';

type PossibleReaderChoices = {
  numbersOr: (fallback: NumberSet) => NumberSet;
  whenChosen: (tell: (choices: ReaderChoices) => void) => void;
  settledWhen: (doneWaiting: boolean) => boolean;
};

const possibleReaderChoices = (chosen: Maybe<ReaderChoices>): PossibleReaderChoices => ({
  numbersOr: fallback => chosen.map(({numbers}) => numbers).orElse(fallback),
  whenChosen: tell => {
    chosen.map(tell);
  },
  settledWhen: doneWaiting => chosen.map(() => doneWaiting).orElse(true)
});

export const useReaderChoices = (): PossibleReaderChoices => {
  const chosen = useContext(ReaderChoicesContext);
  return useMemo(() => possibleReaderChoices(chosen), [chosen]);
};
