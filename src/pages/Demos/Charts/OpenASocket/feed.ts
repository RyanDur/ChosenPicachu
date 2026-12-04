import {MadeUpMessage, madeUpFeed} from './made-up-feed';

export type Feed = {
  arrived: number;
};

export type FeedAction = {type: 'messageArrived'};

const shownAtOnce = 6;

const initial: Feed = {arrived: 4};

const messageArrived = (): FeedAction => ({type: 'messageArrived'});

const reduce = (feed: Feed, action: FeedAction): Feed => {
  switch (action.type) {
    case 'messageArrived':
      return {arrived: feed.arrived + 1};
  }
};

const messagesIn = ({arrived}: Feed): MadeUpMessage[] => [...Array(arrived).keys()].map(madeUpFeed.messageAt);

const newestFirst = (feed: Feed): MadeUpMessage[] => messagesIn(feed).slice(-shownAtOnce).reverse();

const keptIn = (feed: Feed): number => messagesIn(feed).filter(madeUpFeed.kept).length;

export const feed = {initial, reduce, messageArrived, every: 1500, newestFirst, keptIn};
