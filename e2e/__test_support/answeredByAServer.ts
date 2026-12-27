import {createServer, type RequestListener} from 'node:http';
import type {BrowserContext} from '@playwright/test';

// a route can only answer in one piece
export const answeredByAServer = async (
  context: BrowserContext, address: string | RegExp, answers: RequestListener
): Promise<void> => {
  const server = createServer(answers);
  await new Promise<void>(listening => server.listen(0, '127.0.0.1', listening));
  context.on('close', () => {
    server.closeAllConnections();
    server.close();
  });
  const bound = server.address();
  const url = typeof bound === 'object' && bound ? `http://127.0.0.1:${bound.port}/` : '';
  await context.route(address, route => route.continue({url}));
};
