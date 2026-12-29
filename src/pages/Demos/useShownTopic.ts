import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {DemoTopics} from './demoTopics';
import {ShownTopicContext} from './shownTopicContext';

export const useShownTopic = (): DemoTopics => maybe(useContext(ShownTopicContext)).either(topic => topic, () => {
  throw new Error('useShownTopic is read outside ShownTopicContext');
});
