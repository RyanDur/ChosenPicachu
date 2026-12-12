import {ActionDispatch, createContext} from 'react';
import {Feed, FeedAction, feed} from './feed';

export const feeding = createContext<[Feed, ActionDispatch<[FeedAction]>]>(
  [feed.startingWith({count: 0, checksWritten: 'maybe'}), () => undefined]);
