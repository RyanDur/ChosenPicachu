import type {ServerResponse} from 'node:http';
import type {BrowserContext} from '@playwright/test';
import {routeToServer} from './routeToServer';

// WebKit checks the address a route sends a request on to as another site's, and Lichess lets any site in
const openAccessHeaders = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization'};

const textOf = (line: object): string => `${JSON.stringify(line)}\n`;

// Lichess keeps these answers open and adds a line to them as things happen
const servedAt = async (context: BrowserContext, address: string, opensWith: () => object) => {
  const followers = new Set<ServerResponse>();
  await routeToServer(context, address, (request, response) => {
    if (request.method === 'OPTIONS') {
      response.writeHead(204, openAccessHeaders).end();
      return;
    }
    followers.add(response);
    response.on('close', () => followers.delete(response));
    response.writeHead(200, {'content-type': 'application/x-ndjson', ...openAccessHeaders});
    response.write(textOf(opensWith()));
  });
  return {
    adds: (line: object): void => followers.forEach(follower => follower.write(textOf(line))),
    endsWith: (line: object): void => followers.forEach(follower => follower.end(textOf(line)))
  };
};

export const lineStreams = {textOf, servedAt};
