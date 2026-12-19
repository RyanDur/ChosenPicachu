import type {Locator} from '@playwright/test';

const pressed = async (game: Locator, ...presses: readonly RegExp[]): Promise<void> => {
  for (const square of presses) await game.getByRole('button', {name: square}).click();
};

const whiteReachesTheLastRow = (game: Locator): Promise<void> => pressed(game, ...[
  'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'a7', 'a6', 'b5', 'a6', 'c8', 'b7', 'a6', 'b7', 'b8', 'c6', 'b7', 'b8'
].map(square => new RegExp(`^${square},`)));

export const chessMoves = {pressed, whiteReachesTheLastRow};
