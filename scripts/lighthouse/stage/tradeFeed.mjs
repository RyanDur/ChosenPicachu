import {WebSocketServer} from 'ws';
import {recordings} from './recordings.mjs';

const frames = recordings.read('frames.json');

/** @param {import('ws').WebSocket} socket */
const replaysTo = socket => {
  let at = 0;
  socket.on('error', error => console.error(`a feed client sent what the stage cannot read: ${error.message}`));
  socket.once('message', () => {
    const replay = setInterval(() => socket.send(frames[at++ % frames.length]), 80);
    socket.on('close', () => clearInterval(replay));
  });
};

/** @param {import('node:http').Server} server */
const replayedOn = server => {
  new WebSocketServer({server, path: '/ws-feed'}).on('connection', replaysTo);
};

export const tradeFeed = {replayedOn};
