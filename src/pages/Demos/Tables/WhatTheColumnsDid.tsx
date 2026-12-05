import {FC} from 'react';
import {Verdict} from '../Exhibit';
import {useControls} from '../Controls';
import {tableTutorials} from './tutorial-pages';

const widenedInPart = tableTutorials.ordinalOf('resize');

export const WhatTheColumnsDid: FC = () => {
  const {widths} = useControls();
  return widths === 'dealt'
    ? <>
      <Verdict aria-label="what the columns did">The columns hold still. The numbers change inside them.</Verdict>
      <p className="paragraph">A number longer than its column is cut short, as the trader told us. Part {widenedInPart}
        {' '}lets them widen the column.</p>
    </>
    : <>
      <Verdict aria-label="what the columns did">The columns are as wide as their numbers, and each new set of numbers
        moves them.</Verdict>
      <p className="paragraph">A trader reading the vwap column would find it in a new place after each change. Choose
        “dealt by the style sheet” and press the button again.</p>
    </>;
};
