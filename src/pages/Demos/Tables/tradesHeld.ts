import {cells, counts, MarketState, marketReads} from '../Market';

export type TradesHeld = {readonly held: number; readonly changed: number};

const noneYet: TradesHeld = {held: 0, changed: 0};

const of = (state: MarketState): TradesHeld =>
  ({held: marketReads.tradesInTheHour(state), changed: marketReads.cellsWritten(state)});

const alike = (told: TradesHeld, otherTold: TradesHeld): boolean =>
  told.held === otherTold.held && told.changed === otherTold.changed;

const said = ({held, changed}: TradesHeld): string => held === 0
  ? 'No trades held yet.'
  : `${counts.grouped(held)} ${held === 1 ? 'trade' : 'trades'} held. `
    + `The newest one changed ${changed} of ${cells.inTheTable} cells.`;

export const tradesHeld = {noneYet, of, alike, said};
