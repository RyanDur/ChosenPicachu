import {FC} from 'react';
import {TrackDial, useControls} from '../../Controls';
import {Steps} from '../../Recipe';
import {CarryVertical, GripArrows, TurnedVertical} from './steps';
import {eagerBuild} from './eagerBuild';
import {tableTutorials} from '../tutorial-pages';
import {buildRegion} from './build-region';
import '../../Recipe/Recipe.css';
import {StepsOneAtATime} from './StepsOneAtATime';

const {buildSource, rowSource} = eagerBuild;

export const RowRecipe: FC = () => {
  const {track} = useControls();
  return <section aria-label={buildRegion.named(tableTutorials.nameOf('row'))} className="build-steps">
    <TrackDial/>
    <StepsOneAtATime tutorial="row">
      {track === 'pointer'
        ? <>
          <TurnedVertical/>
          <Steps><CarryVertical rowSource={rowSource} buildSource={buildSource}/></Steps>
        </>
        : <Steps><GripArrows rowSource={rowSource} buildSource={buildSource}/></Steps>}
    </StepsOneAtATime>
  </section>;
};
