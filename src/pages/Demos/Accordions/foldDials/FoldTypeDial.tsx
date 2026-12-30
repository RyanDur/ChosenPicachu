import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../../readerSettings/useControls';
import './DialRow.css';
import {FoldType} from '../../readerSettings';

const foldTypes = [{words: 'Inclusive', value: 'inclusive'}, {words: 'Exclusive', value: 'exclusive'}] as const;

const readings: Record<FoldType, string> = {
  inclusive: 'Opening one fold leaves the others as they are.',
  exclusive: 'Opening one fold closes the others.'
};

export const FoldTypeDial: FC = () => {
  const {foldType, change} = useControls();
  return <li className="dial-row veiled-rule-below">
    <fieldset className="dial">
      <legend className="drawn-legend">fold type</legend>
      <PillGlider name="fold-type"
        choices={foldTypes}
        chosen={foldType}
        onChosen={next => change({foldType: next})}/>
    </fieldset>
    <output className="reading paragraph">{readings[foldType]}</output>
  </li>;
};
