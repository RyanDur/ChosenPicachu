import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../../readerSettings/useControls';

export const ChecksChoice: FC = () => {
  const {checkWay, change} = useControls();
  return <fieldset>
    <legend className="drawn-legend">The three checks, written</legend>
    <PillGlider name="checks-written"
      choices={[
        {words: 'with Maybe', value: 'maybe'},
        {words: 'with TypeScript alone', value: 'typescript-alone'}
      ]}
      chosen={checkWay}
      onChosen={next => change({checkWay: next})}/>
  </fieldset>;
};
