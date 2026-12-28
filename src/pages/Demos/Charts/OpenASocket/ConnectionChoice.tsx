import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {PillGlider} from '@components/PillGlider';
import {DemoButton} from '@pages/Demos/DemoButton';
import {useControls} from '../../Controls';
import '@pages/Demos/ControlRow.css';
import {feed} from './feed';
import {useFeed} from './useFeed';
import '@pages/Demos/LittleButton.css';

export const ConnectionChoice: FC = () => {
  const {connection, checksWritten, change} = useControls();
  const [, dispatch] = useFeed();
  const waiting = not(useHydrated());
  return <fieldset className="control-row">
    <legend className="off-screen">the socket</legend>
    <fieldset>
      <legend className="drawn-legend">The connection</legend>
      <PillGlider name="connection"
        choices={[
          {words: 'open', value: 'open'},
          {words: 'closed', value: 'closed'}
        ]}
        chosen={connection}
        onChosen={next => change({connection: next})}/>
    </fieldset>
    <DemoButton type="button" onClick={() => dispatch(feed.messageBrought({connection, checksWritten}))} disabled={waiting}
      className="little-button button card-pressable ink attentive caption smoked-while-disabled">bring the next
      message</DemoButton>
  </fieldset>;
};
