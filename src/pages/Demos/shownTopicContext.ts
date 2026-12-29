import {createContext} from 'react';
import {DemoTopics} from './demoTopics';

export const ShownTopicContext = createContext<DemoTopics | undefined>(undefined);
