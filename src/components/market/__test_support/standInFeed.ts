import {maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {waitFor} from '@testing-library/react';
import {WebSocketClientConnectionProtocol as Client} from '@mswjs/interceptors/WebSocket';
import {feedLink} from '@__test_support/feedLink';
import {server} from '@__test_support/server';
import {standInAddresses} from '@__test_support/standInAddresses';

const subscriptionWait = {timeout: 5000};

const subscription = schema.object({required: {type: schema.literal('subscribe'), channels: schema.unknown}});

const subscribesMatches = (raw: unknown): boolean => maybe(subscription.decode(JSON.parse(String(raw))))
  .map(({channels}) => JSON.stringify(channels))
  .map(channels => channels.includes('matches') && channels.includes('BTC-USD'))
  .orElse(false);

export type Feed = {
  readonly url: string;
  readonly clients: Set<Client>;
  readonly connections: () => number;
};

let feeds = 0;

const opened = (onConnection: (client: Client, clients: Set<Client>) => void): Promise<Feed> => {
  feeds += 1;
  const url = `${standInAddresses.feed}/${feeds}`;
  const clients = new Set<Client>();
  let connections = 0;
  server.use(feedLink.addEventListener('connection', ({client}) => {
    if (client.url.href !== url) {
      return;
    }
    connections += 1;
    onConnection(client, clients);
  }));
  return Promise.resolve({url, clients, connections: () => connections});
};

export const standInFeed = {
  listens: (): Promise<Feed> => opened((client, clients) => {
    client.addEventListener('message', event => {
      if (subscribesMatches(event.data)) {
        clients.add(client);
      }
    });
    client.addEventListener('close', () => {
      clients.delete(client);
    });
  }),
  refuses: (): Promise<Feed> => opened(client => client.close(1006)),
  waitsForASubscriber: async (feed: Feed): Promise<void> => {
    await waitFor(() => expect(feed.clients.size).toBeGreaterThan(0), subscriptionWait);
  },
  broadcast: (feed: Feed, frames: string[]): void =>
    feed.clients.forEach(socket => {
      frames.forEach(frame => socket.send(frame));
    }),
  hangUp: (feed: Feed): void => feed.clients.forEach(socket => socket.close()),
  hangUpAll: (): void => feedLink.clients.forEach(socket => socket.close())
};
