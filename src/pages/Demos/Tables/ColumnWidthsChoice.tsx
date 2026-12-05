import {FC} from 'react';
import {LegendDrawn, PillGlider} from '@components/PillGlider';
import {useControls} from '../Controls';

export const ColumnWidthsChoice: FC = () => {
  const {widths, change} = useControls();
  return <LegendDrawn.Provider value={true}>
    <PillGlider label="The columns’ widths"
      wraps
      name="widths"
      choices={[
        {words: 'sized by what is in them', value: 'sized'},
        {words: 'dealt by the style sheet', value: 'dealt'}
      ]}
      chosen={widths}
      onChosen={next => change({widths: next})}/>
  </LegendDrawn.Provider>;
};
