import {FC} from 'react';
import {Steps} from '../../Recipe';
import {CarryVertical, GripArrows, TurnedVertical} from './steps';
import {eagerBuild} from './eagerBuild';
import {tableTutorials} from '../tutorial-pages';
import {buildRegion} from './build-region';
import '../../Recipe/Recipe.css';
import {StepsOneAtATime} from './StepsOneAtATime';

const {buildSource, rowSource} = eagerBuild;

export const RowRecipe: FC = () =>
  <section aria-label={buildRegion.named(tableTutorials.nameOf('row'))} className="build-steps">
    <StepsOneAtATime>
      <TurnedVertical/>
      <Steps>
        <CarryVertical rowSource={rowSource} buildSource={buildSource}/>
        <GripArrows rowSource={rowSource} buildSource={buildSource}/>
      </Steps>
    </StepsOneAtATime>
  </section>;
