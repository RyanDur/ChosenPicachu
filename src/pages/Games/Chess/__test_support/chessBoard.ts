import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {has, is, maybe, not} from '@ryandur/sand';
import {onTestFinished} from 'vitest';

const pressesBeforeGivingUp = 100;
const squaresAlongAnEdge = 8;

const found = (): Promise<HTMLElement> => screen.findByRole('group', {name: 'The board'});

const gameFound = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: /^A game of chess/});

const clubFound = (): Promise<HTMLElement> => screen.findByRole('article', {name: 'Chess club'});

const clubSays = async (words: string): Promise<HTMLElement> => within(await clubFound()).getByText(words);

const clubHeading = (): Promise<HTMLElement> => screen.findByRole('heading', {level: 2, name: 'Chess club'});

const squareNames = async (): Promise<string[]> =>
  within(await found()).getAllByRole('button').map(square => computeAccessibleName(square));

const sides = async (): Promise<HTMLElement[]> =>
  within(within(await gameFound()).getByRole('list', {name: 'The two sides'})).getAllByRole('listitem');

const sideNamed = (side: HTMLElement): string | undefined => side.textContent?.match(/White|Black/)?.[0];

const sidesNamed = async (): Promise<(string | undefined)[]> => (await sides()).map(sideNamed);

const turnSaid = async (): Promise<string | null> =>
  (await screen.findByText(/^(White|Black) to move$/, {selector: 'p'})).textContent;

const sidesMarkedToMove = async (): Promise<(string | undefined)[]> =>
  (await sides()).filter(side => is(within(side).queryAllByText('to move').length)).map(sideNamed);

const withoutItsClock = (side: HTMLElement): string => within(side).queryAllByRole('timer')
  .reduce((read, clock) => read.replace(maybe(clock.textContent).orElse(''), ''), maybe(side.textContent).orElse(''))
  .trim();

const sidesRead = async (): Promise<string[]> => (await sides()).map(withoutItsClock);

const clock = async (name: string): Promise<HTMLElement> => within(await gameFound()).getByRole('timer', {name});

const clocksIfAny = (): HTMLElement[] => screen.queryAllByRole('timer');

const outsideTheChat = (status: HTMLElement): boolean =>
  not(maybe(screen.queryByRole('region', {name: 'Chat'})).map(chat => chat.contains(status)).orElse(false));

const heard = async (): Promise<string | null> =>
  maybe(within(await gameFound()).getAllByRole('status').find(outsideTheChat)).map(said => said.textContent).orElse(null);

const square = async (name: string): Promise<HTMLElement> =>
  within(await found()).getByRole('button', {name: new RegExp(`^${name},`)});

const holdsFocus = async (): Promise<boolean> => (await found()).contains(document.activeElement);

const tabbedInto = async (board: HTMLElement, pressesLeft: number): Promise<void> => {
  if (board.contains(document.activeElement)) return;
  if (pressesLeft === 0) throw new Error('Tab never reached the board');
  await userEvent.tab();
  return tabbedInto(board, pressesLeft - 1);
};

const tabInto = async (): Promise<void> => tabbedInto(await found(), pressesBeforeGivingUp);

const step = async (key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'): Promise<void> => {
  await userEvent.keyboard(`{${key}}`);
};

const focusesHeard = (): string[] => {
  const heard: string[] = [];
  const focused = ({target}: FocusEvent): void => {
    if (target instanceof Element) heard.push(computeAccessibleName(target));
  };
  document.addEventListener('focusin', focused);
  onTestFinished(() => document.removeEventListener('focusin', focused));
  return heard;
};

const stepToTheEdge = async (key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'): Promise<void> => {
  await userEvent.keyboard(`{${key}}`.repeat(squaresAlongAnEdge));
};

const stepHolding = async (modifier: 'Alt' | 'Control' | 'Meta', key: 'ArrowLeft' | 'ArrowRight'): Promise<void> => {
  await userEvent.keyboard(`{${modifier}>}{${key}}{/${modifier}}`);
};

const nameOf = async (name: string): Promise<string> => computeAccessibleName(await square(name));

// `waitFor` asks again the moment the page changes, before an effect can change it further
const nameWhenFirstShown = (name: string): Promise<string> => waitFor(() => computeAccessibleName(
  within(screen.getByRole('group', {name: 'The board'})).getByRole('button', {name: new RegExp(`^${name},`)})
));

const saidWhenFirstShown = (words: string): Promise<HTMLElement | null> => waitFor(() => {
  screen.getByRole('group', {name: 'The board'});
  return screen.queryByText(words, {selector: 'p'});
});

const enter = async (): Promise<void> => {
  await userEvent.keyboard('{Enter}');
};

const escape = async (): Promise<void> => {
  await userEvent.keyboard('{Escape}');
};

const press = async (name: string): Promise<void> => userEvent.click(await square(name));

const whitePlays = async (): Promise<void> => {
  await press('e2');
  await press('e4');
};

const givesMateAsBlack = async (): Promise<void> => {
  await press('f2');
  await press('f3');
  await press('e7');
  await press('e5');
  await press('g2');
  await press('g4');
  await press('d8');
  await press('h4');
};

const pressAndSlideOff = async (name: string): Promise<void> => {
  await userEvent.pointer({keys: '[MouseLeft>]', target: await square(name)});
  await userEvent.pointer({keys: '[/MouseLeft]', target: await found()});
};

const opensTheMenu = async (): Promise<void> =>
  userEvent.click(within(await gameFound()).getByRole('button', {name: 'Game'}));

const gameMenuIfOpen = (): HTMLElement | null => screen.queryByRole('list', {name: 'Game'});

const gameMenu = async (): Promise<HTMLElement> => {
  if (not(has(gameMenuIfOpen()))) await opensTheMenu();
  return screen.getByRole('list', {name: 'Game'});
};

const menuOffers = async (): Promise<(string | null)[]> =>
  within(await gameMenu()).getAllByRole('listitem').map(entry => entry.textContent);

const menuChoiceOnShow = (choice: string): HTMLElement => screen.getByRole('button', {name: choice});

const menuChoiceOnShowIfAny = (choice: string): HTMLElement | null => screen.queryByRole('button', {name: choice});

const chooseFromTheMenu = async (choice: string): Promise<void> => {
  await userEvent.click(within(await gameMenu()).getByRole('button', {name: choice}));
};

const followFromTheMenu = async (choice: string): Promise<void> => {
  await userEvent.click(within(await gameMenu()).getByRole('link', {name: choice}));
};

const resultSaid = async (words: string): Promise<HTMLElement> => screen.findByText(words, {selector: 'p'});

const saidIfAny = (words: string): HTMLElement | null => screen.queryByText(words, {selector: 'p'});

const noMoreRoomSaidIfAny = (): HTMLElement | null => screen.queryByText(/This browser has no more room/, {selector: 'p'});

const reasonIfAny = (): HTMLElement | null =>
  screen.queryByText(/^(That piece is|The game is over)/, {selector: 'p'});

const movesCard = async (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Moves'});

const movesHeard = async (): Promise<string[][]> =>
  within(await movesCard()).getAllByRole('row').slice(1).map(row => [
    ...within(row).getAllByRole('rowheader').map(number => computeAccessibleName(number)),
    ...within(row).getAllByRole('button').map(move => computeAccessibleName(move))
  ]);

const playedMove = async (name: string): Promise<HTMLElement> =>
  within(await movesCard()).getByRole('button', {name});

const playedMoveOnceListed = async (name: string): Promise<HTMLElement> =>
  within(await movesCard()).findByRole('button', {name});

const tabIntoTheMoves = async (): Promise<void> => {
  within(await movesCard()).getByRole('button', {name: 'Game'}).focus();
  await userEvent.tab();
};

const pointAtMove = async (name: string): Promise<void> => userEvent.hover(await playedMove(name));

const pointAwayFromMove = async (name: string): Promise<void> => userEvent.unhover(await playedMove(name));

const pressMove = async (name: string): Promise<void> => userEvent.click(await playedMove(name));

const wordsOfTheMove = async (words: string): Promise<HTMLElement> => within(await movesCard()).getByText(words);

const focusIsInTheMoves = async (): Promise<boolean> =>
  within(await movesCard()).getByRole('region', {name: 'Moves so far'}).contains(document.activeElement);

const moveKey = async (key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End'): Promise<void> => {
  await userEvent.keyboard(`{${key}}`);
};

const promotionIfAny = (): HTMLElement | null => screen.queryByRole('dialog', {name: 'The pawn becomes a'});

const promotion = (): HTMLElement => screen.getByRole('dialog', {name: 'The pawn becomes a'});

const promotionOffers = (): (string | null)[] =>
  within(within(promotion()).getByRole('group', {name: 'The pawn becomes a'})).getAllByRole('button')
    .map(choice => computeAccessibleName(choice));

const become = async (kind: 'Queen' | 'Rook' | 'Bishop' | 'Knight'): Promise<void> =>
  userEvent.click(within(promotion()).getByRole('button', {name: kind}));

const takeTheMoveBack = async (): Promise<void> =>
  userEvent.click(within(promotion()).getByRole('button', {name: 'Take the move back'}));

const pressInTurn = (...names: readonly string[]): Promise<void> =>
  names.reduce((pressed, name) => pressed.then(() => press(name)), Promise.resolve());

const bringAPawnToTheLastRow = (): Promise<void> => pressInTurn(
  'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'a7', 'a6', 'b5', 'a6', 'c8', 'b7', 'a6', 'b7', 'b8', 'c6', 'b7', 'b8'
);

const makeRoomToCastle = (): Promise<void> =>
  pressInTurn('e2', 'e4', 'e7', 'e5', 'g1', 'f3', 'b8', 'c6', 'f1', 'c4', 'f8', 'c5');

const bringThePositionUpThreeTimes = (): Promise<void> => pressInTurn(
  'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8'
);

const claimIfAny = (): HTMLElement | null =>
  screen.queryByText(/^This position has come up three times/, {selector: 'p'});

const saidUnderTheBoard = async (): Promise<(string | null)[]> => {
  const board = await found();
  const card = await movesCard();
  return within(await gameFound()).getAllByRole('paragraph')
    .filter(said => not(board.contains(said) || card.contains(said)))
    .map(said => said.textContent);
};

const tabOut = (): Promise<void> => userEvent.tab();

const tabBack = (): Promise<void> => userEvent.tab({shift: true});

export const chessBoard = {
  found, gameFound, clubFound, clubSays, clubHeading, squareNames, sidesNamed, turnSaid, sidesMarkedToMove, sidesRead,
  clock, clocksIfAny, whitePlays, givesMateAsBlack, heard, square, holdsFocus, nameOf, nameWhenFirstShown,
  saidWhenFirstShown, menuOffers, opensTheMenu, menuChoiceOnShow, menuChoiceOnShowIfAny,
  chooseFromTheMenu, followFromTheMenu,
  resultSaid, saidIfAny, noMoreRoomSaidIfAny, reasonIfAny, promotionIfAny, promotionOffers, become, takeTheMoveBack,
  bringAPawnToTheLastRow, makeRoomToCastle, movesHeard, bringThePositionUpThreeTimes, claimIfAny, saidUnderTheBoard,
  movesCard, playedMove, playedMoveOnceListed, focusIsInTheMoves, tabIntoTheMoves, moveKey, pointAtMove,
  pointAwayFromMove, pressMove, wordsOfTheMove, tabInto, focusesHeard, step, stepToTheEdge, stepHolding, enter,
  escape, press, pressInTurn, pressAndSlideOff, tabOut, tabBack
};
