import {useContext, useMemo} from 'react';
import {Maybe} from '@ryandur/sand';
import {NumbersShown} from '../readerSettings';
import {ReaderChoices} from './choicesMessage';
import {ReaderChoicesContext} from './readerChoicesContext';

type HeldReaderChoices = {
  numbersOr: (fallback: NumbersShown) => NumbersShown;
  whenChosen: (tell: (choices: ReaderChoices) => void) => void;
  settledWhen: (doneWaiting: boolean) => boolean;
};

const heldReaderChoices = (chosen: Maybe<ReaderChoices>): HeldReaderChoices => ({
  numbersOr: fallback => chosen.map(({numbers}) => numbers).orElse(fallback),
  whenChosen: tell => {
    chosen.map(tell);
  },
  settledWhen: doneWaiting => chosen.map(() => doneWaiting).orElse(true)
});

export const useReaderChoices = (): HeldReaderChoices => {
  const chosen = useContext(ReaderChoicesContext);
  return useMemo(() => heldReaderChoices(chosen), [chosen]);
};
