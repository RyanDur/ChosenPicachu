import {roleText} from '@__test_support/roleText';

const refusals = /^(That piece is|That move was turned away|The game is over, )/;

const drawClaims = /^This position has come up three times/;

export const chessNote = {
  refusalIfAny: (): HTMLElement | null => roleText.ifAny(document.body, 'paragraph', refusals),
  drawClaimIfAny: (): HTMLElement | null => roleText.ifAny(document.body, 'paragraph', drawClaims)
};
