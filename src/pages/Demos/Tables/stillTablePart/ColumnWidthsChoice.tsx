import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../../readerSettings/useControls';

export const ColumnWidthsChoice: FC = () => {
  const {widths, change} = useControls();
  return <fieldset>
    <legend className="drawn-legend">The columns’ widths</legend>
    <PillGlider name="widths"
      choices={[
        {words: 'sized by what is in them', value: 'sized'},
        {words: 'dealt by the style sheet', value: 'dealt'}
      ]}
      chosen={widths}
      onChosen={next => change({widths: next})}/>
  </fieldset>;
};
