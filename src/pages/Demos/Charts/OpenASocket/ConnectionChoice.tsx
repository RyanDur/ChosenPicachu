import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {LegendDrawn, PillGlider} from '@components/PillGlider';
import {useControls} from '../../Controls';
import {feed} from './feed';
import {useFeed} from './useFeed';

const sendLook =
  'little-button button card hairline-outline rounded-corners caption ink attentive smoked-while-disabled reachable';

export const ConnectionChoice: FC = () => {
  const {connection, change} = useControls();
  const [, dispatch] = useFeed();
  const waiting = not(useHydrated());
  return <section className="connection-choice">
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
    <button type="button" tabIndex={0} onClick={() => dispatch(feed.messageArrived())} disabled={waiting} className={sendLook}>send the next
      message</button>
  </section>;
};
