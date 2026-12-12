import {matchOn} from '@ryandur/sand';
import {store} from '@components/store';
import type {Paints} from '@page';
import {Checked, checked} from './checked';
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

type Dispatch = (action: MarketAction) => void;
type Trouble = (trouble: FeedTrouble) => void;

const socketAt = (address: string): Checked<WebSocket> => {
  try {
    return checked.passed(new WebSocket(address));
  } catch {
    return checked.failed;
  }
};

const streamOn = (socket: WebSocket, product: string, paints: Paints, dispatch: Dispatch, onTrouble: Trouble) => {
  const arriving = batchedPerFrame(paints, dispatch);
  const connection = store<Connection, ConnectionChange>({slice: {initial: 'opening', reduce: connectionAfter}});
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

export const streamWithTypeScriptAlone = (
  {address, product}: Subscription,
  paints: Paints,
  dispatch: Dispatch,
  onTrouble: Trouble
): () => void => {
  const socket = socketAt(address);
  if (socket.kind === 'failed') {
    dispatch(marketActions.feedFailed());
    onTrouble({type: 'handshakeRefused'});
    return () => undefined;
  }
  return streamOn(socket.value, product, paints, dispatch, onTrouble);
};
