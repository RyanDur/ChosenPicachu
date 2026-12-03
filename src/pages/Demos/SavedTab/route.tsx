import {FC} from 'react';
import {ToSavedTab} from '@navigation/Tabs';
import {Paths} from '@navigation';
import {usePlaceLeftIn} from '@page';
import {demoTab} from '../demo-tab';

export const Room: FC = () => <ToSavedTab addressOf={tab => demoTab.address(demoTab.topicOf(tab))}
  placeLeft={usePlaceLeftIn(Paths.demos)}/>;
