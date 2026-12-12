import {matchOn} from '@ryandur/sand';
import {store} from '@components/store';
import type {Paints} from '@page';
import {coinbase} from './coinbase';
import {coinbaseWithTypeScriptAlone} from './coinbaseWithTypeScriptAlone';
import {FeedTrouble, Subscription} from './exchange';
import {batchedPerFrame} from './frameBatch';
import {MarketAction, marketActions} from './marketActions';

const connections = ['opening', 'open', 'stopped'] as const;

export type Connection = typeof connections[number];

const matchConnection = matchOn([...connections]);

type ConnectionChange = {readonly type: 'opened'} | {readonly type: 'stopped'};

const opened = (): ConnectionChange => ({type: 'opened'});
const stopped = (): ConnectionChange => ({type: 'stopped'});

const connectionAfter = (_connection: Connection, {type}: ConnectionChange): Connection =>
  type === 'opened' ? 'open' : 'stopped';

export const streamWithTypeScriptAlone = (
  {address, product}: Subscription,
  paints: Paints,
  dispatch: (action: MarketAction) => void,
  onTrouble: (trouble: FeedTrouble) => void
): () => void => {
  const arriving = batchedPerFrame(paints, dispatch);
  const connection = store<Connection, ConnectionChange>({slice: {initial: 'opening', reduce: connectionAfter}});
  const socket = new WebSocket(address);
  socket.addEventListener('open', () => {
    connection.dispatch(opened());
    socket.send(coinbase.subscribeTo(product));
    dispatch(marketActions.feedOpened());
  });
  socket.addEventListener('message', event => {
    const checked = coinbaseWithTypeScriptAlone.decodeTrade(event.data);
    if (checked.kind === 'passed') arriving.hold(checked.value);
  });
  socket.addEventListener('close', () => {
    matchConnection(connection.state, {
      opening: (): void => {
        dispatch(marketActions.feedFailed());
        onTrouble({type: 'handshakeRefused'});
      },
      open: (): void => {
        arriving.handOver();
        dispatch(marketActions.feedFailed());
        onTrouble({type: 'hungUp'});
      },
      stopped: (): void => undefined
    });
  });
  return () => {
    connection.dispatch(stopped());
    arriving.discard();
    socket.close();
  };
};
