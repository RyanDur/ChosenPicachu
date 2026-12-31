import {FC} from 'react';
import {Widths} from '../../readerSettings';
import {useControls} from '../../readerSettings/useControls';
import {tablesBook} from '../partPages';

const widenedInPart = tablesBook.ordinalOf('resize');

type WidthsNote = {readonly outcome: string; readonly meaning: string};

const widthsNotes: Readonly<Record<Widths, WidthsNote>> = {
  dealt: {
    outcome: 'The columns hold still. The numbers change inside them.',
    meaning: `A number longer than its column is cut short, as the trader told us. Part ${widenedInPart} lets them widen the column.`
  },
  sized: {
    outcome: 'The columns are as wide as their numbers, and each new set of numbers moves them.',
    meaning: 'A trader reading the vwap column would find it in a new place after each change. Choose “dealt by the style sheet” and press the button again.'
  }
};

export const ColumnWidthsNote: FC = () => {
  const {outcome, meaning} = widthsNotes[useControls().widths];
  return <>
    <output className="paragraph bold" aria-label="what the columns did">{outcome}</output>
    <p className="paragraph">{meaning}</p>
  </>;
};
