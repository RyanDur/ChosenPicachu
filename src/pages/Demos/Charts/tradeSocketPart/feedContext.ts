import {ActionDispatch, createContext} from 'react';
import {Feed, FeedAction, feed} from './feed';

export const FeedContext = createContext<[Feed, ActionDispatch<[FeedAction]>]>(
  [feed.nothingArrived, () => undefined]);
