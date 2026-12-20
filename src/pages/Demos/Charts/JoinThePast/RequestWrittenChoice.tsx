import {FC} from 'react';
import {LegendLook, PillGlider} from '@components/PillGlider';
import {useControls} from '../../Controls';
import {roomForADrawnLegendLook} from '@pages/Demos/roomForADrawnLegendLook';
import '@pages/Demos/ControlRow.css';

export const RequestWrittenChoice: FC = () => {
  const {requestWritten, change} = useControls();
  return <LegendLook.Provider value="caption uppercase">
    <PillGlider label="The request, written"
      className={roomForADrawnLegendLook}
      name="request-written"
      choices={[
        {words: 'with AsyncResult', value: 'async-result'},
        {words: 'with TypeScript alone', value: 'typescript-alone'}
      ]}
      chosen={requestWritten}
      onChosen={next => change({requestWritten: next})} wraps/>
  </LegendLook.Provider>;
};
