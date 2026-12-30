import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../../../readerSettings/useControls';

export const EntranceDial: FC<{name: string}> = ({name}) => {
  const {enter, change} = useControls();
  return <fieldset>
    <legend className="off-screen">entrance</legend>
    <PillGlider name={name}
      choices={[
        {words: 'Above', value: 'above'},
        {words: 'Below', value: 'below'},
        {words: 'Left', value: 'left'},
        {words: 'Right', value: 'right'}
      ]}
      chosen={enter}
      onChosen={next => change({enter: next})}/>
  </fieldset>;
};
