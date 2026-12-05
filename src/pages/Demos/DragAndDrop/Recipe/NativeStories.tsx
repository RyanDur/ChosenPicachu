import {FC} from 'react';
import {Origin, useControls} from '../../Controls';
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

const itemSources: Record<Origin, Sample> = {keep: keepItemSource, hide: hideItemSource};

export const NativeStories: FC = () => {
  const {origin, motion} = useControls();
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
        <AcceptTheDrop itemSource={itemSource}/>
        <InnerHalf/>
        <CommitCrossing/>
        {origin === 'keep' ? <KeepStanding/> : <FadeOrigin itemSource={itemSource}/>}
        {motion === 'static' ? <DirectState/> : <SlideCrossed/>}
        <RoadEnd/>
      </Steps>
    </Story>
    <StraightToOrder gripSource={gripSource}/>
  </>;
};
