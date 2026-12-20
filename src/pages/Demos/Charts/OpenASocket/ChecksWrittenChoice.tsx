import {FC} from 'react';
import {LegendLook, PillGlider} from '@components/PillGlider';
import {useControls} from '../../Controls';
import {roomForADrawnLegendLook} from '@pages/Demos/roomForADrawnLegendLook';
import '@pages/Demos/ControlRow.css';

export const ChecksWrittenChoice: FC = () => {
  const {checksWritten, change} = useControls();
  return <LegendLook.Provider value="caption uppercase">
    <PillGlider label="The three checks, written"
      className={roomForADrawnLegendLook}
      name="checks-written"
      choices={[
        {words: 'with Maybe', value: 'maybe'},
        {words: 'with TypeScript alone', value: 'typescript-alone'}
      ]}
      chosen={checksWritten}
      onChosen={next => change({checksWritten: next})}/>
  </LegendLook.Provider>;
};
