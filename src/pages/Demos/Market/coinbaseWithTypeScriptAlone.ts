import {Checked, checked} from './checked';
import {coinbase, Trade, TradeRow} from './coinbase';

const parsed = (raw: unknown): Checked<unknown> => {
  try {
    return checked.passed(JSON.parse(String(raw)));
  } catch {
    return checked.failed;
  }
};

const matched = (json: unknown): Checked<TradeRow> => {
  try {
    return checked.passed(coinbase.MatchDecoder.forceDecode(json));
  } catch {
    return checked.failed;
  }
};

const toTrade = (row: TradeRow): Checked<Trade> => {
  const price = coinbase.numberIn(row.price);
  const tradedAt = Date.parse(row.time);
  const size = coinbase.numberIn(row.size);
  return Number.isNaN(price) || Number.isNaN(tradedAt) || Number.isNaN(size)
    ? checked.failed
    : checked.passed({id: row.trade_id, price, tradedAt, size, takerSide: coinbase.takerSideOf(row.side)});
};

const decodeTrade = (raw: unknown): Checked<Trade> =>
  checked.bind(checked.bind(parsed(raw), matched), toTrade);

export const coinbaseWithTypeScriptAlone = {decodeTrade};
