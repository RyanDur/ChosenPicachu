import {ActionDispatch, createContext} from 'react';
import {Feed, FeedAction, feed} from './feed';

export const feeding = createContext<[Feed, ActionDispatch<[FeedAction]>]>(
  [feed.nothingArrived, () => undefined]);
