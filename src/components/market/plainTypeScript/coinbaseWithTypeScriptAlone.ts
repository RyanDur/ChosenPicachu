import {Track, tracks} from './tracks';
import {coinbase, Trade, TradeRow} from '../coinbase';

const parsed = (raw: unknown): Track<unknown> => {
  try {
    return tracks.passed(JSON.parse(String(raw)));
  } catch {
    return tracks.failed;
  }
};

const matched = (json: unknown): Track<TradeRow> => {
  try {
    return tracks.passed(coinbase.MatchDecoder.forceDecode(json));
  } catch {
    return tracks.failed;
  }
};

const toTrade = (row: TradeRow): Track<Trade> => {
  const price = coinbase.numberIn(row.price);
  const tradedAt = Date.parse(row.time);
  const size = coinbase.numberIn(row.size);
  return Number.isNaN(price) || Number.isNaN(tradedAt) || Number.isNaN(size)
    ? tracks.failed
    : tracks.passed({id: row.trade_id, price, tradedAt, size, takerSide: coinbase.takerSideOf(row.side)});
};

const decodeTrade = (raw: unknown): Track<Trade> =>
  tracks.bind(tracks.bind(parsed(raw), matched), toTrade);

export const coinbaseWithTypeScriptAlone = {parsed, matched, toTrade, decodeTrade};
