import type {Page} from '@playwright/test';

const NOW = 1700000000000;

const recentTrades = [
  {trade_id: 2, price: '50002.00', size: '0.25', side: 'buy', time: new Date(NOW).toISOString()},
  {trade_id: 1, price: '50001.00', size: '0.10', side: 'sell', time: new Date(NOW - 30 * 60000).toISOString()}
];

const history = '**/trade-history/products/*/trades*';

export const market = (page: Page) => ({
  answers: async (): Promise<void> => {
    await page.route(history, route => route.fulfill({json: recentTrades}));
  },
  keepsItsFeedQuiet: async (): Promise<void> => {
    await page.routeWebSocket(/ws-feed/, () => undefined);
  },
  keepsItsHistoryQuiet: async (): Promise<void> => {
    await page.route(history, () => undefined);
  },
  refuses: async (): Promise<void> => {
    await page.route(history, route => route.fulfill({status: 500, json: []}));
  },
  thisHour: ['2', '1', '1', '0.35', '$50,001.71', '+$1.00']
});
