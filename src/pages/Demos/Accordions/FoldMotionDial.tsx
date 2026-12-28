import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../Controls';
import '../DialRow.css';
import {dialRowLook} from '../dialRowLook';
import {FoldMotion} from '../ReaderSettings';

const foldMotions = [
  {words: 'Reveal', value: 'reveal'},
  {words: 'Drawer', value: 'drawer'},
  {words: 'Static', value: 'static'}
] as const;

const motions: Record<FoldMotion, string> = {
  reveal: 'The text is uncovered from its first line down.',
  drawer: 'The text slides down from under its bar.',
  static: 'The fold opens at once, with nothing moving.'
};

const lessMotion = 'If your system asks for less motion, every fold here opens at once, whichever you choose.';

export const FoldMotionDial: FC = () => {
  const {foldMotion, change} = useControls();
  return <li className={dialRowLook}>
    <fieldset className="dial">
      <legend className="drawn-legend">fold motion</legend>
      <PillGlider name="fold-motion"
        choices={foldMotions}
        chosen={foldMotion}
        onChosen={next => change({foldMotion: next})}/>
    </fieldset>
    <output className="reading paragraph">
      <span className="when-motion-allowed">{motions[foldMotion]}</span> <span className="when-less-motion">
        {lessMotion}</span>
    </output>
  </li>;
};
