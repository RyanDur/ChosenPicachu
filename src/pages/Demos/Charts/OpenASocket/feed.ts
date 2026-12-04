import {MadeUpMessage, madeUpFeed} from './made-up-feed';

export type Feed = {
  arrived: number;
  kept: number;
  newestFirst: readonly MadeUpMessage[];
};

export type FeedAction = {type: 'messageArrived'};

const shownAtOnce = 6;

const arrival = ({arrived, kept, newestFirst}: Feed): Feed => {
  const message = madeUpFeed.messageAt(arrived);
  return {
    arrived: arrived + 1,
    kept: madeUpFeed.kept(message) ? kept + 1 : kept,
    newestFirst: [message, ...newestFirst].slice(0, shownAtOnce)
  };
};

const initial: Feed = [...Array(4).keys()].reduce(arrival, {arrived: 0, kept: 0, newestFirst: []});

const messageArrived = (): FeedAction => ({type: 'messageArrived'});

const reduce = (feed: Feed, action: FeedAction): Feed => {
  switch (action.type) {
    case 'messageArrived':
      return arrival(feed);
  }
};

export const feed = {initial, reduce, messageArrived, every: 1500};
