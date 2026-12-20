import {FC} from 'react';
import {LegendLook, PillGlider} from '@components/PillGlider';
import {useControls} from '../../Controls';

export const PastChoice: FC = () => {
  const {past, change} = useControls();
  return <LegendLook.Provider value="caption uppercase">
    <PillGlider label="The past"
      name="past"
      choices={[
        {words: 'not fetched yet', value: 'not-fetched'},
        {words: 'fetched', value: 'fetched'}
      ]}
      chosen={past}
      onChosen={next => change({past: next})}/>
  </LegendLook.Provider>;
};
