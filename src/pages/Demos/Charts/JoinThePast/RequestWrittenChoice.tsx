import {FC} from 'react';
import {LegendLook, PillGlider} from '@components/PillGlider';
import {useControls} from '../../Controls';

export const RequestWrittenChoice: FC = () => {
  const {requestWritten, change} = useControls();
  return <LegendLook.Provider value="caption uppercase">
    <PillGlider label="The request, written"
      name="request-written"
      choices={[
        {words: 'with AsyncResult', value: 'async-result'},
        {words: 'with TypeScript alone', value: 'typescript-alone'}
      ]}
      chosen={requestWritten}
      onChosen={next => change({requestWritten: next})}/>
  </LegendLook.Provider>;
};
