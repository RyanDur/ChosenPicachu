import * as schema from 'schemawax';
import {maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {Period} from '@components/market/candles';
import {desk} from './desk';
import {readerSettings} from '../../readerSettings';
import {ChartKind} from '../chartKinds';

export const useDesk = () => {
  const {[readerSettings.deskParam]: charts = desk.unwritten, keep} =
    useDecodedSearchParams({[readerSettings.deskParam]: schema.string});
  const seats = desk.dealt(charts);
  return {
    seats,
    charts,
    omissions: desk.omissions(charts),
    absentKinds: desk.absent(seats),
    periodOf: (kind: ChartKind): Period =>
      maybe(seats.find(seat => seat.kind === kind)).map(({period}) => period).orElse(Period.hour),
    choosePeriod: (kind: ChartKind, period: Period) =>
      keep({[readerSettings.deskParam]: desk.periodChosen(kind, period, seats)}),
    add: (kind: ChartKind) => keep({[readerSettings.deskParam]: desk.added(kind, seats)}),
    remove: (at: number) => keep({[readerSettings.deskParam]: desk.without(at, seats)}),
    reorder: (from: number, to: number, options?: {replace?: boolean}) =>
      keep({[readerSettings.deskParam]: desk.seated(from, to, seats)}, options)
  };
};
