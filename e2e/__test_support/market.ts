import type {Page} from '@playwright/test';

const NOW = 1700000000000;

const recentTrades = [
  {trade_id: 2, price: '50002.00', size: '0.25', side: 'buy', time: new Date(NOW).toISOString()},
  {trade_id: 1, price: '50001.00', size: '0.10', side: 'sell', time: new Date(NOW - 30 * 60000).toISOString()}
];

const aTrade = (id: number): string => JSON.stringify({
  type: 'match',
  trade_id: id,
  price: '50003.00',
  size: '0.0126',
  side: 'buy',
  time: new Date().toISOString()
});

const history = '**/trade-history/products/*/trades*';

export const market = (page: Page) => ({
  answers: async (): Promise<void> => {
    await page.route(history, route => route.fulfill({json: recentTrades}));
  },
  keepsItsFeedQuiet: async (): Promise<void> => {
    await page.routeWebSocket(/ws-feed/, () => undefined);
  },
  sendsTradesWhenTold: async (): Promise<{arrive: (count: number) => Promise<void>}> => {
    const {promise: open, resolve} = Promise.withResolvers<(frame: string) => void>();
    let sent = 0;
    await page.routeWebSocket(/ws-feed/, socket => {
      socket.onMessage(() => resolve(frame => socket.send(frame)));
    });
    return {
      arrive: async (count: number): Promise<void> => {
        const send = await open;
        Array.from({length: count}, () => aTrade(++sent)).forEach(send);
      }
    };
  },
  heldThisHour: (count: number) => page.getByText(`${count} trades in the last hour`, {exact: true}).first(),
  refuses: async (): Promise<void> => {
    await page.route(history, route => route.fulfill({status: 500, json: []}));
  },
  thisHour: ['2', '1', '1', '0.35', '$50,001.71', '+$1.00']
});
