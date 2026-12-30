import {maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {WebSocketClientConnectionProtocol as Client} from '@mswjs/interceptors/WebSocket';
import {feedLink} from '@__test_support/feedLink';
import {server} from '@__test_support/server';
import {standInAddresses} from '@__test_support/standInAddresses';

export type Taken = 'bought' | 'sold';

// Coinbase marks a trade with the side of the order that was waiting, so a trade a buyer took is marked sell
export const coinbaseSide = (taken: Taken): 'buy' | 'sell' => taken === 'bought' ? 'sell' : 'buy';

type FrameParts = {
  price: string;
  id: number;
  at?: number;
  size?: string;
  taken?: Taken;
};

export const tradeFrameWith = ({price, id, at = 1700000000000, size = '0.01', taken = 'sold'}: FrameParts): string => JSON.stringify({
  type: 'match',
  trade_id: id,
  maker_order_id: 'maker',
  taker_order_id: 'taker',
  side: coinbaseSide(taken),
  size,
  price,
  product_id: 'BTC-USD',
  sequence: id,
  time: new Date(at).toISOString()
});

export const tradeFrame = (price: number, at = 1700000000000, size = '0.01', taken: Taken = 'sold'): string =>
  tradeFrameWith({price: String(price), id: 900000 + price, at, size, taken});

export const nonTradeFrame = (price: number): string => JSON.stringify({
  type: 'ticker',
  trade_id: 900000 + price,
  price: String(price),
  product_id: 'BTC-USD',
  time: new Date(1700000000000).toISOString()
});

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

export const listeningFeed = (refusing = false): Promise<Feed> => {
  feeds += 1;
  const url = `${standInAddresses.feed}/${feeds}`;
  const clients = new Set<Client>();
  let connections = 0;
  server.use(feedLink.addEventListener('connection', ({client}) => {
    if (client.url.href !== url) {
      return;
    }
    connections += 1;
    if (refusing) {
      client.close(1006);
      return;
    }
    client.addEventListener('message', event => {
      if (subscribesMatches(event.data)) {
        clients.add(client);
      }
    });
    client.addEventListener('close', () => {
      clients.delete(client);
    });
  }));
  return Promise.resolve({url, clients, connections: () => connections});
};

export const urlOf = ({url}: Feed): string => url;

export const broadcast = (feed: Feed, frames: string[]): void =>
  feed.clients.forEach(socket => {
    frames.forEach(frame => socket.send(frame));
  });

export const hangUp = (feed: Feed): void => feed.clients.forEach(socket => socket.close());

export const hangUpEveryFeed = (): void => feedLink.clients.forEach(socket => socket.close());
