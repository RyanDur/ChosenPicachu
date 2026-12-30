import {coinbaseSide} from './coinbaseSide';

const NOW = 1700000000000;

export const tradeHistoryRows = [
  {trade_id: 4, price: '50004.00', size: '0.01', side: coinbaseSide('bought'), time: new Date(NOW).toISOString()},
  {trade_id: 3, price: '50003.00', size: '0.05', side: coinbaseSide('bought'), time: new Date(NOW - 3 * 60000).toISOString()},
  {trade_id: 2, price: '50002.00', size: '0.25', side: coinbaseSide('sold'), time: new Date(NOW - 10 * 60000).toISOString()},
  {trade_id: 1, price: '50001.00', size: '0.10', side: coinbaseSide('bought'), time: new Date(NOW - 30 * 60000).toISOString()}
];
