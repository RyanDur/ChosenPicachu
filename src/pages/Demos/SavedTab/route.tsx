import {FC} from 'react';
import {ToSavedTab} from '@navigation/Tabs';
import {RenamedChoices} from '@navigation/renamed-choices';
import {demoTab} from '../demo-tab';
import {renamedChoices} from '../renamed-choices';

export const Room: FC = () => <RenamedChoices renamed={renamedChoices}>
  <ToSavedTab addressOf={tab => demoTab.address(demoTab.topicOf(tab))}/>
</RenamedChoices>;
