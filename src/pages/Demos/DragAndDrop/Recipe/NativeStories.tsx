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
import keepAnimated from '../KeepAnimatedList.tsx?sample';
import keepStatic from '../KeepStaticList.tsx?sample';
import hideAnimated from '../HideAnimatedList.tsx?sample';
import hideStatic from '../HideStaticList.tsx?sample';

const listSources: Record<Origin, Record<Motion, Sample>> = {
  keep: {animated: keepAnimated, static: keepStatic},
  hide: {animated: hideAnimated, static: hideStatic}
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
        {motion === 'static' ? <DirectState listSource={listSource}/> : <SlideCrossed listSource={listSource}/>}
        <RoadEnd/>
      </Steps>
    </Story>
    <StraightToOrder gripSource={gripSource}/>
  </>;
};
