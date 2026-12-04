import {FC} from 'react';
import {TrackDial, useControls} from '../../Controls';
import {Steps, Stories, Story} from '../../Recipe';
import {CarryVertical, GripArrows, TurnedVertical} from './steps';
import {eagerBuild} from './eagerBuild';
import {tableTutorials} from '../tutorial-pages';
import {buildRegion} from './build-region';
import '../../Recipe/Recipe.css';
import {tableStories} from './table-stories';

const {buildSource, rowSource} = eagerBuild;

export const RowRecipe: FC = () => {
  const {track} = useControls();
  return <section aria-label={buildRegion.named(tableTutorials.nameOf('row'))} className="build-steps">
    <TrackDial/>
    <Stories>
      <Story titleId={tableTutorials.storyIdOf('row')}
        can={tableStories.row.can} soThat={tableStories.row.soThat}>
        {track === 'pointer'
          ? <>
            <TurnedVertical/>
            <Steps><CarryVertical rowSource={rowSource} buildSource={buildSource}/></Steps>
          </>
          : <Steps><GripArrows rowSource={rowSource} buildSource={buildSource}/></Steps>}
      </Story>
    </Stories>
  </section>;
};
