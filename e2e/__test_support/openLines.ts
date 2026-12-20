import {createServer, ServerResponse} from 'node:http';
import type {BrowserContext} from '@playwright/test';

// WebKit checks the address a route sends a request on to as another site's, and Lichess lets any site in
const letsAnySiteIn = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization'};

const lineFor = (line: object): string => `${JSON.stringify(line)}\n`;

// a route can only answer in one piece, and Lichess keeps these answers open and adds a line to them as things happen
const servedAt = async (context: BrowserContext, address: string, opensWith: () => object) => {
  const followers = new Set<ServerResponse>();
  const server = createServer((request, response) => {
    if (request.method === 'OPTIONS') {
      response.writeHead(204, letsAnySiteIn).end();
      return;
    }
    followers.add(response);
    response.on('close', () => followers.delete(response));
    response.writeHead(200, {'content-type': 'application/x-ndjson', ...letsAnySiteIn});
    response.write(lineFor(opensWith()));
  });
  await new Promise<void>(listening => server.listen(0, '127.0.0.1', listening));
  context.on('close', () => {
    server.closeAllConnections();
    server.close();
  });
  const bound = server.address();
  const url = typeof bound === 'object' && bound ? `http://127.0.0.1:${bound.port}/` : '';
  await context.route(address, route => route.continue({url}));
  return {
    adds: (line: object): void => followers.forEach(follower => follower.write(lineFor(line))),
    endsWith: (line: object): void => followers.forEach(follower => follower.end(lineFor(line)))
  };
};

export const openLines = {lineFor, servedAt};
