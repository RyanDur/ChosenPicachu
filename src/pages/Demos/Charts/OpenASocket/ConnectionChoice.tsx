import {FC} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {LegendLook, PillGlider} from '@components/PillGlider';
import {DemoButton} from '@pages/Demos/DemoButton';
import {useControls} from '../../Controls';
import {littleButtonLook} from '@pages/Demos/littleButtonLook';
import {controlRowLook} from '@pages/Demos/controlRowLook';
import {roomForADrawnLegendLook} from '@pages/Demos/roomForADrawnLegendLook';
import '@pages/Demos/ControlRow.css';
import {feed} from './feed';
import {useFeed} from './useFeed';
import '@pages/Demos/LittleButton.css';

export const ConnectionChoice: FC = () => {
  const {connection, checksWritten, change} = useControls();
  const [, dispatch] = useFeed();
  const waiting = not(useHydrated());
  return <fieldset className={classes.of(controlRowLook, roomForADrawnLegendLook)}>
    <legend className="off-screen">the socket</legend>
    <LegendLook.Provider value="caption uppercase">
      <PillGlider label="The connection"
        name="connection"
        choices={[
          {words: 'open', value: 'open'},
          {words: 'closed', value: 'closed'}
        ]}
        chosen={connection}
        onChosen={next => change({connection: next})}/>
    </LegendLook.Provider>
    <DemoButton type="button" onClick={() => dispatch(feed.messageBrought({connection, checksWritten}))} disabled={waiting}
      className={littleButtonLook}>bring the next
      message</DemoButton>
  </fieldset>;
};
