import {ActionDispatch, useContext} from 'react';
import {Feed, FeedAction} from './feed';
import {feeding} from './feeding';

export const useFeed = (): [Feed, ActionDispatch<[FeedAction]>] => useContext(feeding);
