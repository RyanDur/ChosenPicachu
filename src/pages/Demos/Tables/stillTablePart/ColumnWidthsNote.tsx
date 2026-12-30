import {FC} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {tableTutorials} from '../partPages';

const widenedInPart = tableTutorials.ordinalOf('resize');

export const ColumnWidthsNote: FC = () => {
  const {widths} = useControls();
  return widths === 'dealt'
    ? <>
      <output className="paragraph bold" aria-label="what the columns did">The columns hold still. The numbers change
        inside them.</output>
      <p className="paragraph">A number longer than its column is cut short, as the trader
        told us. Part {widenedInPart} lets them widen the column.</p>
    </>
    : <>
      <output className="paragraph bold" aria-label="what the columns did">The columns are as wide as their numbers, and
        each new set of numbers moves them.</output>
      <p className="paragraph">A trader reading the vwap column would find it in a new place after each change. Choose
        “dealt by the style sheet” and press the button again.</p>
    </>;
};
