import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../../readerSettings/useControls';

export const PastChoice: FC = () => {
  const {past, change} = useControls();
  return <fieldset>
    <legend className="drawn-legend">The past</legend>
    <PillGlider name="past"
      choices={[
        {words: 'not fetched yet', value: 'not-fetched'},
        {words: 'fetched', value: 'fetched'}
      ]}
      chosen={past}
      onChosen={next => change({past: next})}/>
  </fieldset>;
};
