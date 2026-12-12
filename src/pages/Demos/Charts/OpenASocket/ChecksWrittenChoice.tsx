import {FC} from 'react';
import {classes} from '@components';
import {LegendDrawn, PillGlider} from '@components/PillGlider';
import {useControls} from '../../Controls';
import {controlRowLook} from '@pages/Demos/controlRowLook';
import {roomForADrawnLegendLook} from '@pages/Demos/roomForADrawnLegendLook';
import '@pages/Demos/ControlRow.css';

export const ChecksWrittenChoice: FC = () => {
  const {checksWritten, change} = useControls();
  return <fieldset className={classes.of(controlRowLook, roomForADrawnLegendLook)}>
    <legend className="off-screen">the checks</legend>
    <LegendDrawn.Provider value={true}>
      <PillGlider label="The three checks, written"
        name="checks-written"
        choices={[
          {words: 'with Maybe', value: 'maybe'},
          {words: 'with TypeScript alone', value: 'typescript-alone'}
        ]}
        chosen={checksWritten}
        onChosen={next => change({checksWritten: next})}/>
    </LegendDrawn.Provider>
  </fieldset>;
};
