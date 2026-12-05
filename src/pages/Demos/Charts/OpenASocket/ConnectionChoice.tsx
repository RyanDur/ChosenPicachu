import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {LegendDrawn, PillGlider} from '@components/PillGlider';
import {DemoButton} from '@pages/Demos/DemoButton';
import {useControls} from '../../Controls';
import {littleButtonLook} from '@pages/Demos/littleButtonLook';
import {feed} from './feed';
import {useFeed} from './useFeed';
import './ConnectionChoice.css';

export const ConnectionChoice: FC = () => {
  const {connection, change} = useControls();
  const [, dispatch] = useFeed();
  const waiting = not(useHydrated());
  return <fieldset className="connection-choice">
    <legend className="off-screen">the socket</legend>
    <LegendDrawn.Provider value={true}>
      <PillGlider label="The connection"
        name="connection"
        choices={[
          {words: 'open', value: 'open'},
          {words: 'closed', value: 'closed'}
        ]}
        chosen={connection}
        onChosen={next => change({connection: next})}/>
    </LegendDrawn.Provider>
    <DemoButton type="button" onClick={() => dispatch(feed.messageBrought(connection))} disabled={waiting}
      className={littleButtonLook}>bring the next
      message</DemoButton>
  </fieldset>;
};
