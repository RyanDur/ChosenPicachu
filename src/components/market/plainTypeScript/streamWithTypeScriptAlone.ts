import {store} from '@components/store';
import {Track, tracks} from './tracks';
import {coinbase} from '../coinbase';
import {coinbaseWithTypeScriptAlone} from './coinbaseWithTypeScriptAlone';
import {FeedTrouble, Subscription} from '../exchange';
import {batchedPerFrame} from '../frameBatch';
import {MarketAction, marketActions} from '../marketActions';
import type {Paints} from '../paints';

type SocketState = 'opening' | 'open' | 'stopped';

type ConnectionChange = {readonly type: 'opened'} | {readonly type: 'stopped'};

const opened = (): ConnectionChange => ({type: 'opened'});
const stopped = (): ConnectionChange => ({type: 'stopped'});

const connectionAfter = (connection: SocketState, {type}: ConnectionChange): SocketState =>
  connection === 'stopped' || type === 'stopped' ? 'stopped' : 'open';

type Dispatch = (action: MarketAction) => void;
type Trouble = (trouble: FeedTrouble) => void;

const socketAt = (address: string): Track<WebSocket> => {
  try {
    return tracks.passed(new WebSocket(address));
  } catch {
    return tracks.failed;
  }
};

type Opened = {socket: WebSocket; product: string};

const streamOn = ({socket, product}: Opened, paints: Paints, dispatch: Dispatch, onTrouble: Trouble) => {
  const arriving = batchedPerFrame(paints, dispatch);
  const connection = store<SocketState, ConnectionChange>({slice: {initial: 'opening', reduce: connectionAfter}});
  socket.addEventListener('open', () => {
    const opens: Record<SocketState, () => void> = {
      opening: () => {
        connection.dispatch(opened());
        socket.send(coinbase.subscribeTo(product));
        dispatch(marketActions.feedOpened());
      },
      open: () => undefined,
      stopped: () => undefined
    };
    opens[connection.state]();
  });
  socket.addEventListener('message', event => {
    const track = coinbaseWithTypeScriptAlone.decodeTrade(event.data);
    if (track.type === 'passed') arriving.hold(track.held);
  });
  socket.addEventListener('close', () => {
    const closed: Record<SocketState, () => void> = {
      opening: () => {
        dispatch(marketActions.feedFailed());
        onTrouble({type: 'handshakeRefused'});
      },
      open: () => {
        arriving.handOver();
        dispatch(marketActions.feedFailed());
        onTrouble({type: 'hungUp'});
      },
      stopped: () => undefined
    };
    closed[connection.state]();
  });
  return () => {
    connection.dispatch(stopped());
    arriving.discard();
    socket.close();
  };
};

const open = ({address, product}: Subscription, paints: Paints, dispatch: Dispatch, onTrouble: Trouble): () => void => {
  const socket = socketAt(address);
  if (socket.type === 'failed') {
    dispatch(marketActions.feedFailed());
    onTrouble({type: 'handshakeRefused'});
    return () => undefined;
  }
  return streamOn({socket: socket.held, product}, paints, dispatch, onTrouble);
};

export const streamWithTypeScriptAlone = {open};
