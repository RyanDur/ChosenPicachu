import {createContext} from 'react';
import {DemoTopics} from './demoTopics';

export const ShownTopic = createContext<DemoTopics | undefined>(undefined);
