import {FC} from 'react';
import {LegendDrawn, PillGlider} from '@components/PillGlider';
import {useControls} from '../../Controls';

export const PastChoice: FC = () => {
  const {past, change} = useControls();
  return <LegendDrawn.Provider value={true}>
    <PillGlider label="The past"
      name="past"
      choices={[
        {words: 'not fetched yet', value: 'not-fetched'},
        {words: 'fetched', value: 'fetched'}
      ]}
      chosen={past}
      onChosen={next => change({past: next})}/>
  </LegendDrawn.Provider>;
};
