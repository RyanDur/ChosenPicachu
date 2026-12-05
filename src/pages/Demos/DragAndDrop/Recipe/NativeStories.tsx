import {FC} from 'react';
import {useControls} from '../../Controls';
import {Steps, Story} from '../../Recipe';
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

export const NativeStories: FC = () => {
  const {origin, motion} = useControls();
  return <>
    <Story titleId="native-sort-story"
      can="The user can arrange the list by hand"
      soThat="it reads in the order they mean">
      <PlatformCurrency/>
      <ListGuarantees/>
      <Steps>
        <ArmTheDrag/>
        <HoldTheAloft/>
        <AcceptTheDrop/>
        <InnerHalf/>
        <CommitCrossing/>
        {origin === 'keep' ? <KeepStanding/> : <FadeOrigin/>}
        {motion === 'static' ? <DirectState/> : <SlideCrossed/>}
        <RoadEnd/>
      </Steps>
    </Story>
    <StraightToOrder gripSource={gripSource}/>
  </>;
};
