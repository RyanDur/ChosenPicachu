import {FC} from 'react';
import {LegendLook, PillGlider} from '@components/PillGlider';
import {useControls} from '../Controls';

export const ColumnWidthsChoice: FC = () => {
  const {widths, change} = useControls();
  return <LegendLook.Provider value="caption uppercase">
    <PillGlider label="The columns’ widths"
      wraps
      name="widths"
      choices={[
        {words: 'sized by what is in them', value: 'sized'},
        {words: 'dealt by the style sheet', value: 'dealt'}
      ]}
      chosen={widths}
      onChosen={next => change({widths: next})}/>
  </LegendLook.Provider>;
};
