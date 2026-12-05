import {FC} from 'react';
import {MotionDial, useControls} from '../../../Controls';
import {Codes, Says, Snippet, DialStep, StepHeading, Want, Words, lines, carve} from '../../../Recipe';
import {listSources} from './listSources';

export const DirectState: FC = () => {
  const {origin, motion} = useControls();
  const listSource = listSources[origin][motion];
  return <DialStep>
    <StepHeading title="Start the static list with motion off"><MotionDial name="native-motion"/></StepHeading>
    <Words>
      <Want>Motion is not free: it competes with the drag, costs a frame, and some readers ask for none.</Want>
      <Says>This is the static list. It runs the same reducer as the others, started with <code className="monospaced">animated: false</code>, so a move changes the order and records no slide. React draws the new order on
        the next frame, and a keyboard move works the same way.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...carve.between(listSource, 'const [sort, dispatch] = useReducer(', 'const [sort, dispatch] = useReducer('),
        lines.aside('// animated: false, so no slide is ever recorded')
      ]}/>
    </Codes>
  </DialStep>;
};
