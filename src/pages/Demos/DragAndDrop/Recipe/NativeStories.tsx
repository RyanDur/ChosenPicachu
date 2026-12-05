import {FC} from 'react';
import {Motion, Origin, useControls} from '../../Controls';
import {Sample, Steps, Story} from '../../Recipe';
import {
  AcceptTheDrop,
  ArmTheDrag,
  CommitCrossing,
  DirectState,
  FadeOrigin,
  HoldTheAloft,
  InnerHalf,
  KeepStanding,
  ListGuarantees,
  PlatformCurrency,
  RoadEnd,
  SlideCrossed,
  StraightToOrder
} from './steps';
import gripSource from '../items/Grip.tsx?sample';
import keepItemSource from '../items/KeepItem.tsx?sample';
import hideItemSource from '../items/HideItem.tsx?sample';
import eagerKeepAnimated from '../EagerKeepAnimatedList.tsx?sample';
import eagerKeepStatic from '../EagerKeepStaticList.tsx?sample';
import eagerHideAnimated from '../EagerHideAnimatedList.tsx?sample';
import eagerHideStatic from '../EagerHideStaticList.tsx?sample';

const listSources: Record<Origin, Record<Motion, Sample>> = {
  keep: {animated: eagerKeepAnimated, static: eagerKeepStatic},
  hide: {animated: eagerHideAnimated, static: eagerHideStatic}
};

const itemSources: Record<Origin, Sample> = {keep: keepItemSource, hide: hideItemSource};

export const NativeStories: FC = () => {
  const {origin, motion} = useControls();
  const listSource = listSources[origin][motion];
  const itemSource = itemSources[origin];
  return <>
    <Story titleId="native-sort-story"
      can="The user can arrange the list by hand"
      soThat="it reads in the order they mean">
      <PlatformCurrency/>
      <ListGuarantees/>
      <Steps>
        <ArmTheDrag itemSource={itemSource}/>
        <HoldTheAloft/>
        <AcceptTheDrop listSource={listSource} itemSource={itemSource}/>
        <InnerHalf/>
        <CommitCrossing listSource={listSource}/>
        {origin === 'keep' ? <KeepStanding listSource={listSource}/> : <FadeOrigin itemSource={itemSource}/>}
        {motion === 'static' ? <DirectState listSource={listSource}/> : <SlideCrossed/>}
        <RoadEnd/>
      </Steps>
    </Story>
    <StraightToOrder gripSource={gripSource}/>
  </>;
};
