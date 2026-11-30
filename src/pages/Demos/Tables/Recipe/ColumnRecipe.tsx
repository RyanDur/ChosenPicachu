import {FC} from 'react';
import {TrackDial, useControls} from '../../Controls';
import {Steps, Stories, Story} from '../../Recipe';
import {
  AccessTrack,
  AgainstTheStream,
  AnimatedMotion,
  ArrowsSpeak,
  CssShare,
  DeadZone,
  DragSurface,
  EagerPace,
  FocusLands,
  HideOrigin,
  LiftOnce,
  ListenersOnce,
  NamesInTheCode,
  OrderInState,
  OwnedPixels,
  TheImplementation,
  TheWholeBuild,
  TwoRoads,
  WalkSlides
} from './steps';
import {eagerBuild} from './eagerBuild';
import {tableTutorials} from '../tutorial-pages';
import {buildRegion} from './build-region';
import cssSource from '@components/DragSortableTable/motion.css?sample';
import '../../Recipe/Recipe.css';

const {react, vanilla, tableSource, buildSource, headerSource} = eagerBuild;

const ByPointer: FC = () => <>
  <NamesInTheCode/>
  <TwoRoads/>
  <TheImplementation react={react} vanilla={vanilla}/>
  <TheWholeBuild tableSource={tableSource} buildSource={buildSource}/>
  <AgainstTheStream/>
  <OwnedPixels/>
  <Steps>
    <CssShare/>
    <OrderInState tableSource={tableSource} buildSource={buildSource}/>
    <ListenersOnce buildSource={buildSource}/>
    <LiftOnce headerSource={headerSource} buildSource={buildSource}/>
    <DragSurface headerSource={headerSource}/>
    <DeadZone/>
    <EagerPace headerSource={headerSource} buildSource={buildSource}/>
    <HideOrigin headerSource={headerSource} cssSource={cssSource} buildSource={buildSource}/>
    <AnimatedMotion headerSource={headerSource} cssSource={cssSource} buildSource={buildSource}/>
  </Steps>
</>;

const ByKeys: FC = () => <>
  <NamesInTheCode/>
  <AccessTrack/>
  <TheImplementation react={react} vanilla={vanilla}/>
  <Steps>
    <FocusLands headerSource={headerSource}/>
    <ArrowsSpeak headerSource={headerSource} buildSource={buildSource}/>
    <WalkSlides headerSource={headerSource} buildSource={buildSource}/>
  </Steps>
</>;

export const ColumnRecipe: FC = () => {
  const {track} = useControls();
  return <section aria-label={buildRegion.named(tableTutorials.nameOf('column'))} className="build-steps">
    <TrackDial/>
    <Stories>
      <Story titleId="sort-column-story"
        can="The trader can sort by column"
        soThat="the measures they compare sit beside each other">
        {track === 'pointer' ? <ByPointer/> : <ByKeys/>}
      </Story>
    </Stories>
  </section>;
};
