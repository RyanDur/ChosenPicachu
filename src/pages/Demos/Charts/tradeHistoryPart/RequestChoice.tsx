import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from '../../readerSettings/useControls';

export const RequestChoice: FC = () => {
  const {requestWay, change} = useControls();
  return <fieldset>
    <legend className="drawn-legend">The request, written</legend>
    <PillGlider name="request-written"
      choices={[
        {words: 'with AsyncResult', value: 'async-result'},
        {words: 'with TypeScript alone', value: 'typescript-alone'}
      ]}
      chosen={requestWay}
      onChosen={next => change({requestWay: next})}/>
  </fieldset>;
};
