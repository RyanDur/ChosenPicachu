import {ws} from 'msw';
import {not} from '@ryandur/sand';
import {WebSocketClientConnectionProtocol as Client} from '@mswjs/interceptors/WebSocket';
import {server} from '@__test_support/server';
import {instantPaints, feedFrames} from '../../__test_support';
import {FeedTrouble} from '../../exchange';
import {MarketAction} from '../../marketActions';
import type {Paints} from '../../paints';
import {plainStream} from '../plainStream';

const exchangeAt = 'ws://exchange.test';
const coinbase = ws.link(exchangeAt);
const refusingAt = 'ws://refused.test';

const coinbaseOnSubscribe = (answer: (client: Client) => void): void =>
  server.use(coinbase.addEventListener('connection', ({client}) => {
    client.addEventListener('message', event => {
      if (typeof event.data === 'string' && event.data.includes('subscribe')) {
        answer(client);
      }
    });
  }));

const aStream = (address = exchangeAt, paints: Paints = instantPaints) => {
  const dispatched: MarketAction[] = [];
  const told: FeedTrouble[] = [];
  const stop = plainStream.open(
    {address, product: 'BTC-USD'}, paints, action => dispatched.push(action), trouble => told.push(trouble));
  const pricesHandedOver = (): number[] => dispatched
    .flatMap(action => action.type === 'tradesArrived' ? action.trades.map(({price}) => price) : []);
  const types = (): string[] => dispatched.map(({type}) => type);
  return {stop, told, pricesHandedOver, types};
};

describe('the socket, written with TypeScript alone', () => {
  test('should tell the page the feed opened, and hand over only the trades that pass the three checks', async () => {
    coinbaseOnSubscribe(client => {
      client.send('<html lang="en">502 Bad Gateway</html>');
      client.send(feedFrames.trade(100));
    });

    const {types, pricesHandedOver} = aStream();

    await vi.waitFor(() => expect(pricesHandedOver()).toEqual([100]));
    expect(types()).toContain('feedOpened');
  });

  test('should hand over the trades it holds, then tell a hang-up, when the exchange closes an open connection', async () => {
    coinbaseOnSubscribe(client => {
      client.send(feedFrames.trade(100));
      // msw drops a message sent in the same turn as close, where a real socket delivers it first
      setTimeout(() => client.close());
    });

    const neverPainting: Paints = {requestAnimationFrame: () => 1, cancelAnimationFrame: () => undefined};
    const {told, types, pricesHandedOver} = aStream(exchangeAt, neverPainting);

    await vi.waitFor(() => expect(told).toEqual([{type: 'hungUp'}]));
    expect(pricesHandedOver()).toEqual([100]);
    expect(types().slice(-1)).toEqual(['feedFailed']);
  });

  test('should tell a refused handshake when the connection closes before it opens', async () => {
    server.use(ws.link(refusingAt).addEventListener('connection', ({client}) => client.close(1011)));
    const {told, types} = aStream(refusingAt);

    await vi.waitFor(() => expect(told).toEqual([{type: 'handshakeRefused'}]));
    expect(types()).toEqual(['feedFailed']);
  });

  test('should tell a refused handshake when the address is not one a socket can open', () => {
    const {told, types} = aStream('ftp://exchange.test');

    expect(told).toEqual([{type: 'handshakeRefused'}]);
    expect(types()).toEqual(['feedFailed']);
  });

  test('should tell nothing when the page closes the connection itself', async () => {
    const hungUp: Client[] = [];
    server.use(coinbase.addEventListener('connection', ({client}) => {
      client.addEventListener('close', () => hungUp.push(client));
    }));
    const {stop, told, types} = aStream();
    await vi.waitFor(() => expect(types()).toContain('feedOpened'));

    stop();

    await vi.waitFor(() => expect(hungUp).toHaveLength(1));
    expect(told).toEqual([]);
    expect(types()).not.toContain('feedFailed');
  });

  test('should hand over nothing it holds when the page closes the connection itself', async () => {
    coinbaseOnSubscribe(client => client.send(feedFrames.trade(100)));
    const asked: FrameRequestCallback[] = [];
    const canceled: number[] = [];
    const paintedWhenTold: Paints = {
      requestAnimationFrame: paint => asked.push(paint),
      cancelAnimationFrame: frame => {
        canceled.push(frame);
      }
    };
    const {stop, told, pricesHandedOver} = aStream(exchangeAt, paintedWhenTold);
    await vi.waitFor(() => expect(asked).toHaveLength(1));

    stop();
    asked.filter((_, at) => not(canceled.includes(at + 1))).forEach(paint => paint(0));

    expect(pricesHandedOver()).toEqual([]);
    expect(told).toEqual([]);
  });

  test('should tell nothing when the page closes the connection before it opens', async () => {
    const connected: Client[] = [];
    const hungUp: Client[] = [];
    server.use(coinbase.addEventListener('connection', ({client}) => {
      connected.push(client);
      client.addEventListener('close', () => hungUp.push(client));
    }));
    const stopped = aStream();

    stopped.stop();

    const later = aStream();
    await vi.waitFor(() => expect(later.types()).toContain('feedOpened'));
    const [latersClient] = connected.slice(-1);
    later.stop();
    await vi.waitFor(() => expect(hungUp).toContain(latersClient));
    expect(stopped.told).toEqual([]);
    expect(stopped.types()).toEqual([]);
  });
});
