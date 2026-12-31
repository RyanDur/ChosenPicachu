import {screen} from '@testing-library/react';

const refusalIfAny = (): HTMLElement | null =>
  screen.queryByText(/^(That piece is|That move was turned away|The game is over, )/, {selector: 'p'});

const drawClaimIfAny = (): HTMLElement | null =>
  screen.queryByText(/^This position has come up three times/, {selector: 'p'});

export const chessNote = {refusalIfAny, drawClaimIfAny};
