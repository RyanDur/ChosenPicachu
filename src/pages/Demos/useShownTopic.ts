import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {DemoTopics} from './demoTopics';
import {ShownTopic} from './shownTopic';

export const useShownTopic = (): DemoTopics => maybe(useContext(ShownTopic)).either(topic => topic, () => {
  throw new Error('useShownTopic is read outside ShownTopic');
});
