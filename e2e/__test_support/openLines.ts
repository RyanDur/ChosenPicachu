import type {ServerResponse} from 'node:http';
import type {BrowserContext} from '@playwright/test';
import {answeredByAServer} from './answeredByAServer';

// WebKit checks the address a route sends a request on to as another site's, and Lichess lets any site in
const letsAnySiteIn = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization'};

const lineFor = (line: object): string => `${JSON.stringify(line)}\n`;

// Lichess keeps these answers open and adds a line to them as things happen
const servedAt = async (context: BrowserContext, address: string, opensWith: () => object) => {
  const followers = new Set<ServerResponse>();
  await answeredByAServer(context, address, (request, response) => {
    if (request.method === 'OPTIONS') {
      response.writeHead(204, letsAnySiteIn).end();
      return;
    }
    followers.add(response);
    response.on('close', () => followers.delete(response));
    response.writeHead(200, {'content-type': 'application/x-ndjson', ...letsAnySiteIn});
    response.write(lineFor(opensWith()));
  });
  return {
    adds: (line: object): void => followers.forEach(follower => follower.write(lineFor(line))),
    endsWith: (line: object): void => followers.forEach(follower => follower.end(lineFor(line)))
  };
};

export const openLines = {lineFor, servedAt};
