import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../../readerSettings/useControls';

export const WorldGlider: FC = () => {
  const {world, change} = useControls();
  return <fieldset>
    <legend className="off-screen">world</legend>
    <PillGlider name="table-world"
      choices={[
        {words: 'React', value: 'react'},
        {words: 'Vanilla', value: 'vanilla'}
      ]}
      chosen={world}
      onChosen={next => change({world: next})}/>
  </fieldset>;
};
