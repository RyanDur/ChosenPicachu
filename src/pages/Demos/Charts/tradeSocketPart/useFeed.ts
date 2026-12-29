import {ActionDispatch, useContext} from 'react';
import {Feed, FeedAction} from './feed';
import {FeedContext} from './feedContext';

export const useFeed = (): [Feed, ActionDispatch<[FeedAction]>] => useContext(FeedContext);
