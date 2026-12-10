import {FC} from 'react';
import {Codes, Says, Snippet, Step, StepHeading, Steps, Story, Tell, Want, Words, carve, Sample, lines} from '../../../Recipe';

export const StraightToOrder: FC<{gripSource: Sample}> = ({gripSource}) =>
  <Story titleId="native-keyboard-story"
    can="The user can arrange the list from the keyboard"
    soThat="the keys go straight to the order">
    <Tell>Drag and drop has no keyboard events, and it does not matter: dragging was never the goal, the order
      changing is.</Tell>
    <Steps>
      <Step>
        <StepHeading title="Arrows go straight to the order"/>
        <Words>
          <Want>A keyboard user needs the same reorders, and drag and drop cannot give them.</Want>
          <Says>The grip is a real button, so a screen reader announces it and the keys press it with no extra code. It
            asks for its own tab stop, because Safari’s plain Tab passes over buttons. Its keydown handler turns a left
            or right arrow into a step of one place and dispatches it, with no drag involved. The reducer moves the
            item, and an item already at an end stays where it is. While the item, or the neighbor it would step past,
            is still sliding, the reducer ignores the step.</Says>
        </Words>
        <Codes>
          <Snippet label="TS" lines={[
            ...carve.unit(gripSource, 'const steps'), lines.blank,
            ...carve.unit(gripSource, 'onKeyDown={event =>')
          ]}/>
        </Codes>
      </Step>
    </Steps>
  </Story>;
